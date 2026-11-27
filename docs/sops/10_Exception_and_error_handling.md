# SOP-10: End-to-End Exception & Error Handling

**Module:** System Resilience, Retry Strategies, Dead-Letter Queue & Circuit Breakers  
**Scope:** Network failure, SAP timeouts, Partial failures, Idempotency, Compensation Transactions  
**SAP Clean Core:** Robust handling ensures SAP S/4HANA core never enters an inconsistent state  
**Last Updated:** 2026-11-26

---

## 1. Resilience Philosophy

PODZO operates across three disparate infrastructure tiers:
1. **Low-Bandwidth Mobile:** Drivers in transit with intermittent 2G/3G connectivity.
2. **High-Availability Cloud:** BTP / Node.js web portal and microservices.
3. **On-Premise Core:** SAP S/4HANA behind enterprise firewalls and Cloud Connector.

Failures are treated as expected normal conditions. The core principle is: **Zero Silent Failures, Absolute Auditability, Guaranteed Idempotency.**

---

## 2. Failure Scenarios & Standard Operating Responses

```mermaid
flowchart TD
    Request["Transaction Initiated"] --> CallSAP{"SAP Available?"}
    
    CallSAP -->|Yes - Success 200/201| CommitLocal["Commit Local DB State"]
    
    CallSAP -->|No - 503 / Timeout / ECONNREFUSED| OutboxQueue["Enqueue to sap_outbox Table"]
    OutboxQueue --> RetryJob["Scheduled Retry Engine (Exponential Backoff)"]
    RetryJob -->|Attempts < 5| CallSAP
    RetryJob -->|Attempts >= 5| DeadLetter["Move to dead_letter_queue & Alert CA"]
    
    CallSAP -->|400 / 422 Business Logic Error| Compensate["Trigger Compensation Logic & Surface to UI"]
```

---

## 3. The Transactional Outbox Pattern

To prevent two-phase commit (2PC) failures between the local database and SAP, all state updates destined for SAP pass through the transactional outbox:

### 3.1 Schema: `sap_outbox`
```sql
CREATE TABLE sap_outbox (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    aggregate_type VARCHAR(50) NOT NULL, -- 'INVOICE', 'POD', 'BILTY'
    aggregate_id VARCHAR(50) NOT NULL,
    operation_type VARCHAR(20) NOT NULL,  -- 'POST', 'PATCH'
    destination_api VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,
    headers JSONB,
    status VARCHAR(20) DEFAULT 'PENDING', -- 'PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'DEAD_LETTER'
    retry_count INT DEFAULT 0,
    max_retries INT DEFAULT 5,
    last_error TEXT,
    next_retry_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_outbox_retry ON sap_outbox(status, next_retry_at) WHERE status IN ('PENDING', 'FAILED');
```

---

## 4. Specific Exception Procedures

### 4.1 Scenario A: Driver Uploads POD in Zero-Connectivity Zone
- **Behavior:** WhatsApp client queues image locally.
- **Portal Action:** If driver uses web app, service worker caches image in IndexedDB with local timestamp. Pushes to `/api/v1/pod/upload` once connection restores.
- **Verification:** Timestamp validated against GPS telemetry track to verify driver was physically at customer site at claimed time.

### 4.2 Scenario B: Supervisor Reports Partial Quantity Loaded
- **Condition:** Measured weighbridge weight is $>2\%$ below ordered Sales Order quantity.
- **Process:**
  1. Portal sets delivery status to `LOAD_EXCEPTION_PARTIAL`.
  2. Bilty generation is LOCKED.
  3. High-priority approval task routed to Company Admin dashboard.
  4. CA either:
     - **Approves Short-Shipment:** Delivery quantity adjusted in portal DB; Bilty generated for actual loaded weight.
     - **Rejects Short-Shipment:** Driver instructed to reload or await supplementary stock.

### 4.3 Scenario C: SAP Outbound Delivery Service Times Out During Invoice Park
- **Root Cause:** SAP dialog process exhaustion, RFC backlog, or Cloud Connector tunnel latency $> 10000\text{ ms}$.
- **Resolution:**
  1. Portal records invoice record in `invoices` with `status = 'PARK_PENDING'`.
  2. Outbox entry created with unique `idempotency_key = 'INV-PARK-' || delivery_id`.
  3. UI displays: *"Invoice parking submitted to SAP background queue. Document will update shortly."*
  4. Background worker polls `API_BILLING_DOCUMENT_SRV` with filter on `ReferenceDocument eq :delivery_id` to verify if SAP created the document before attempting re-submission.

### 4.4 Scenario D: Customer Rejects Stamped POD (Damage / Tampering)
- **Resolution:**
  1. Customer selects "Reject" in portal and provides photo evidence of damaged cargo.
  2. Status set to `POD_DISPUTED`.
  3. Automated block placed on Invoice Generation in portal.
  4. Ticket auto-generated for CA and TA claims desk.
  5. If debit note agreed: CA initiates Credit Memo request in SAP via `API_CREDIT_MEMO_REQUEST_SRV`.

---

## 5. Dead-Letter Queue & Administrative Intervention

Any outbox message reaching 5 failed attempts is promoted to `DEAD_LETTER`:
1. Automated email/Teams notification sent to SAP Integration Admin.
2. Entry visible on `/admin/integration-health` dashboard.
3. Provides payload viewer, error log, and manual action buttons:
   - **Replay:** Resets retry count to 0 and invokes immediate retry.
   - **Discard:** Marks message cancelled (requires mandatory reason code for audit).
   - **Edit & Resubmit:** Allows fixing malformed payload values (e.g. invalid tax code or currency).
