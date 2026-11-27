# SOP-06: CA — POD Verification, Invoice Generation, Park & Post

**Persona:** Company Admin (CA)  
**SAP Clean Core:** Released APIs only.  
**Last Updated:** 2026-11-26

---

## 1. Trigger
Customer submits physical stamp / POD confirmation (SOP-05 §6). CA receives notification.

---

## 2. GET: Fetch POD for Verification

| Field | Value |
|---|---|
| Source | Portal DB — `pod_uploads` JOIN `pod_confirmations` |
| Returns | POD image URL, driver upload timestamp, customer stamp image URL, delivery details |
| SAP call? | NO — POD images stored in portal DB / file storage |

CA views:
- Original order qty (from SO)
- Loaded qty (from weighbridge certificate)
- POD image (uploaded by Driver via WhatsApp)
- Customer-stamped POD image
- Any concerns raised (from `delivery_concerns`)

---

## 3. POST: POD Reject

| Field | Value |
|---|---|
| Trigger | CA clicks "Reject" on POD review screen |
| Mandatory | Rejection reason (text, min 20 chars) |
| Portal write | `pod_verifications`: `{ delivery_id, decision:'REJECTED', reason, decided_by, decided_at }` |
| Notification | Driver, TA, Supervisor notified |
| SAP write | [R&D - OPEN] Update delivery status/note on LIKP via `API_OUTBOUND_DELIVERY_SRV` [ASSUMED] |
| Effect | Delivery status = `POD_REJECTED`; TA initiates investigation |

---

## 4. POST: POD Approve — Partial Quantity

| Field | Value |
|---|---|
| Trigger | CA approves only part of delivered quantity (mismatch resolved as partial) |
| Portal write | `pod_verifications`: `{ decision:'APPROVED_PARTIAL', approved_qty, uom, reason }` |
| SAP write | [R&D - OPEN] Update ActualDeliveredQty on LIPS via `API_OUTBOUND_DELIVERY_SRV` [ASSUMED] |
| Effect | Invoice generated for approved qty only |
| Clean-Core | `API_OUTBOUND_DELIVERY_SRV` PATCH on `A_OutboundDeliveryItem.ActualDeliveredQuantity` [ASSUMED] |

---

## 5. POST: POD Approve — Full Quantity

| Field | Value |
|---|---|
| Trigger | CA approves full delivered quantity |
| Portal write | `pod_verifications`: `{ decision:'APPROVED_FULL', approved_qty = so_qty }` |
| SAP write | Same as §4 (ActualDeliveredQty = RequestedQty) [ASSUMED] |
| Effect | Invoice generated for full SO quantity |

---

## 6. POST: Generate Invoice → Park in SAP

| Field | Value |
|---|---|
| Trigger | CA clicks "Generate Invoice" (available after POD approval) |
| API | `API_BILLING_DOCUMENT_SRV` [ASSUMED / R&D - OPEN] |
| HTTP Method | POST |
| Scenario | Create Billing Document (SD billing, type F2 or equivalent) |
| Payload | Reference delivery number, billing date, payer (KNA1 key), items with approved qty and price |
| SAP Tables | VBRK (header created), VBRP (items created) |
| Mandatory fields | `BillingDocumentType`, `SalesOrganization`, `ReferenceDocument`, `ReferenceDocumentCategory`, `BillingDocumentDate` |
| Park meaning | Billing document saved in `VBRK` with status = preliminary (not yet FI-posted) |
| Portal write | `invoices`: `{ so_id, delivery_id, billing_doc_id, status:'PARKED', parked_at, parked_by }` |
| Clean-Core | ✅ if `API_BILLING_DOCUMENT_SRV` Create is activated. Else Z-BAPI wrapper [R&D - OPEN] |
| Idempotency | Check `invoices` for existing `billing_doc_id` before POSTing to SAP |

**SAP POST payload (illustrative):**
```json
{
  "BillingDocumentType": "F2",
  "BillingDocumentDate": "2026-11-28",
  "ReferenceDocument": "0080000001",
  "ReferenceDocumentCategory": "J",
  "to_Item": [
    {
      "ReferenceDocument": "0080000001",
      "ReferenceDocumentItem": "000010",
      "BilledQuantity": "25000",
      "BilledQuantityUnit": "KG"
    }
  ]
}
```

**CSRF flow:**
1. `GET /sap/opu/odata/sap/API_BILLING_DOCUMENT_SRV/$metadata` with header `X-CSRF-Token: Fetch`
2. Extract token from response header `x-csrf-token`
3. Use token in POST request header

---

## 7. POST: Invoice → Post (Release to Accounting)

| Field | Value |
|---|---|
| Trigger | CA reviews parked invoice and clicks "Post" |
| API | `API_BILLING_DOCUMENT_SRV` [ASSUMED / R&D - OPEN] |
| HTTP Method | POST or PATCH (action to release) |
| Effect | FI accounting document created: BKPF (header) + BSEG (line items) |
| AR item | BSID/BSAD — open AR item created for Customer |
| Portal write | `invoices.status = 'POSTED'`, `posted_at`, `fi_doc_id` |
| Idempotency | Check `invoices.fi_doc_id` not null before re-sending |
| Clean-Core | Same API as Park — `API_BILLING_DOCUMENT_SRV` release action [R&D - OPEN] |

> [!CAUTION]
> [R&D - OPEN] If `API_BILLING_DOCUMENT_SRV` does not support Park/Post separately, use VF01 BDC or a custom Z-BAPI deployed as a CAP service on BTP. Flag this as a clean-core gap.

---

## 8. Error Handling

| Scenario | Action |
|---|---|
| POD image not readable | CA manually enters delivery confirmation details; flag for audit |
| SAP billing API unavailable | Queue in `sap_outbox`; retry background job every 5 min |
| CSRF token expired | Re-fetch and retry once |
| Duplicate billing document | Detect via `billing_doc_id` in `invoices` table; skip POST |
| FI posting error | Surface SAP error message verbatim; store in `invoices.sap_error` |
| Partial approval > loaded qty | Validate: `approved_qty <= loaded_qty`; reject at UI level |

---

## 9. Data Flow Summary

```
POD received (portal) 
  → CA reviews 
  → Reject: portal DB + SAP status update [R&D]
  → Approve Full/Partial: portal DB + SAP delivery qty update [R&D]
  → Generate Invoice: SAP billing doc created (VBRK/VBRP) + portal invoices record
  → Park: VBRK saved, no FI doc
  → Post: FI doc created (BKPF/BSEG), AR open item (BSID)
  → Customer notified → Payment cycle (SOP-05 §8)
```

---

## 10. Env Variables Used

```
SAP_HOST=http://192.168.1.55:8000
SAP_CLIENT=200
SAP_USERNAME=<from secret>
SAP_PASSWORD=<from secret>
SAP_TIMEOUT_MS=10000
SAP_MAX_RETRIES=3
CSRF_FETCH_PATH=/sap/opu/odata/sap/API_BILLING_DOCUMENT_SRV/$metadata
```
