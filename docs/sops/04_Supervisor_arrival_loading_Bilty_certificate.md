# SOP-04: Supervisor Arrival Verification, OTP Check, Loading Confirmation, Bilty & Weight Certificate
**Version:** 1.0  **Date:** 2026-11-26  **Status:** DRAFT — Awaiting SAP R&D Verification  
**Actors:** Supervisor, Company Admin (CA), System  **SAP Module:** SD (read), ArchiveLink (write — R&D)

---

## 1. Purpose
Supervisor verifies driver arrival at loading point (OTP), confirms vehicle loaded weight (full or partial), generates the Bilty document, and optionally posts the Bilty to SAP as an attachment on the Outbound Delivery. Full-load path is automatic; partial-load path requires CA approval before Bilty is generated.

---

## 2. Preconditions
- `transport_assignments.status = 'OTP_VERIFIED'` (driver OTP verified per SOP-03 Step 3)
- Supervisor authenticated in PODZO portal (JWT, role = `SUPERVISOR`)
- Portal DB tables exist: `arrival_events`, `weighbridge_records`, `bilty_records`, `transport_assignments`, `sales_orders`, `sales_order_items`
- SAP `API_SALES_ORDER_SRV` accessible for SO quantity reference **[VERIFIED]**
- SAP ArchiveLink endpoint available for Bilty document attachment **[ASSUMED — R&D - OPEN]**

---

## 3. Step-by-Step Procedure

### Step 1: Supervisor Views Assignment Details
**Actor:** Supervisor  
**Action:** Supervisor opens the PODZO portal, navigates to "Active Assignments" and selects the relevant assignment.  
**API/DB Call (Frontend → PODZO Backend):**
```http
GET /api/v1/transport-assignments/:assignment_id
Headers:
  Authorization: Bearer <Supervisor_JWT>
```
**DB Read (JOIN across portal tables):**
```sql
SELECT ta.*, so.sap_sales_order_id, so.sold_to_party, so.ship_to_party,
       so.requested_delivery, so.net_amount, so.currency,
       soi.material, soi.requested_qty, soi.qty_unit, soi.net_weight,
       d.full_name AS driver_name, d.phone_whatsapp,
       v.registration_number, v.vehicle_type, v.capacity_kg,
       od.sap_delivery_document
FROM transport_assignments ta
JOIN sales_orders so ON so.sap_sales_order_id = ta.sap_sales_order_id
JOIN sales_order_items soi ON soi.sap_sales_order_id = ta.sap_sales_order_id
JOIN drivers d ON d.id = ta.driver_id
JOIN vehicles v ON v.id = ta.vehicle_id
LEFT JOIN outbound_deliveries od ON od.sap_sales_order_id = ta.sap_sales_order_id
WHERE ta.id = ':assignment_id'
  AND ta.supervisor_id = '<supervisor_uuid>';   -- Supervisor can only view assigned assignments
```
**Response:** Full assignment details including SO quantities, driver details, vehicle.  
**Status Transition:** N/A (read only)

---

### Step 2: Fetch SO Quantities from SAP (Live Verification)
**Actor:** System (backend fetches on page load for Supervisor)  
**Action:** Fetch current SO item quantities from SAP to show authoritative quantities to Supervisor for comparison against physical load.  
**API/DB Call (Backend → SAP):**
```http
GET http://192.168.1.55:8000/sap/opu/odata/sap/API_SALES_ORDER_SRV/A_SalesOrder('<SalesOrderNo>')
    ?$expand=to_Item
    &$select=SalesOrder,SoldToParty,to_Item/SalesOrderItem,to_Item/Material,
             to_Item/RequestedQuantity,to_Item/RequestedQuantityUnit,
             to_Item/ProductNetWeight,to_Item/ItemWeightUnit,
             to_Item/OverallSDProcessStatus
    &sap-client=200
Headers:
  Authorization: Basic <base64(SAP_USER:SAP_PASSWORD)>
  Accept: application/json
```
**[VERIFIED — `API_SALES_ORDER_SRV` / `A_SalesOrder` confirmed in codebase]**  
**Response:** SAP-authoritative quantities per line item.  
**DB Write:** Update `sales_order_items.requested_qty` if changed from last sync (upsert, do not change `portal_status`).  
**Status Transition:** N/A

---

### Step 3: Supervisor Records Arrival Event
**Actor:** Supervisor  
**Action:** Supervisor logs physical arrival. If arrived late (beyond `transport_assignments.planned_departure_at` + expected transit time), mandatory reason required.  
**API/DB Call (Frontend → PODZO Backend):**
```http
POST /api/v1/arrival-events
Headers:
  Authorization: Bearer <Supervisor_JWT>
  Content-Type: application/json
Body:
{
  "assignment_id": "uuid-of-assignment",
  "arrived_at": "2026-11-26T07:45:00Z",
  "is_on_time": true,
  "late_reason": null,
  "supervisor_notes": "Vehicle arrived clean, driver compliant"
}
```
**Late Detection Logic:**
```
is_late = arrived_at > (transport_assignments.planned_departure_at + route_expected_transit_minutes)
if is_late AND late_reason IS NULL → HTTP 422 "Late arrival reason is required"
```
**DB Write — `arrival_events` table:**
```
arrival_events:
  id                = UUID (PK)
  assignment_id     = FK → transport_assignments
  arrived_at        = datetime (from payload)
  server_logged_at  = NOW()
  is_on_time        = boolean
  late_reason       = text (nullable if on time)
  supervisor_notes  = text
  supervisor_id     = Supervisor UUID
  reported_to_ta    = false          -- set true when TA notified
  created_at        = NOW()
```
**If late:** Trigger portal notification to TA: `"Supervisor [name] logged late arrival for assignment [id]: [reason]."` Update `reported_to_ta = true`.

---

### Step 4: Weighbridge — Capture Tare Weight, Gross Weight, Loaded Weight
**Actor:** Supervisor  
**Action:** Supervisor enters weighbridge readings (tare = empty truck weight, gross = loaded truck weight). Loaded (net) weight computed by system.  
**API/DB Call (Frontend → PODZO Backend):**
```http
POST /api/v1/weighbridge-records
Headers:
  Authorization: Bearer <Supervisor_JWT>
  Content-Type: application/json
Body:
{
  "assignment_id": "uuid-of-assignment",
  "tare_weight_kg": 8500,
  "gross_weight_kg": 28500,
  "weighbridge_id": "WB-001",
  "weigh_datetime": "2026-11-26T07:50:00Z",
  "weighbridge_certificate_no": "WBC-20261126-0042"
}
```
**Backend Computation:**
```
loaded_net_weight_kg = gross_weight_kg - tare_weight_kg  → 20000 kg
so_expected_weight_kg = SUM(sales_order_items.net_weight) for this assignment's SO
weight_variance_pct = ABS(loaded_net_weight_kg - so_expected_weight_kg) / so_expected_weight_kg × 100
is_full_load = weight_variance_pct <= 2.0  -- within 2% tolerance = full load
is_partial_load = weight_variance_pct > 2.0 OR gross_weight < so_expected_weight threshold
```
**DB Write — `weighbridge_records` table:**
```
weighbridge_records:
  id                           = UUID (PK)
  assignment_id                = FK → transport_assignments
  tare_weight_kg               = decimal(10,2)
  gross_weight_kg              = decimal(10,2)
  loaded_net_weight_kg         = decimal(10,2)      -- computed
  so_expected_weight_kg        = decimal(10,2)
  weight_variance_pct          = decimal(5,2)       -- computed
  is_full_load                 = boolean
  weighbridge_id               = text
  weigh_datetime               = datetime
  weighbridge_certificate_no   = text
  supervisor_id                = UUID
  created_at                   = NOW()
```
**Status Transition:** Depends on `is_full_load`:
- Full load → `transport_assignments.status = 'LOADED_FULL'`
- Partial load → `transport_assignments.status = 'LOADED_PARTIAL'`

---

### Step 5A: Full Load Path — Generate Bilty
**Actor:** Supervisor (initiates), System (generates)  
**Precondition:** `weighbridge_records.is_full_load = true`  
**Action:** Supervisor clicks "Generate Bilty". System creates Bilty record and document.

**API/DB Call (Frontend → PODZO Backend):**
```http
POST /api/v1/bilty-records
Headers:
  Authorization: Bearer <Supervisor_JWT>
  Content-Type: application/json
Body:
{
  "assignment_id": "uuid-of-assignment",
  "load_type": "FULL"
}
```
**Backend generates Bilty document:**
- Pull data from `transport_assignments`, `sales_orders`, `sales_order_items`, `weighbridge_records`, `drivers`, `vehicles`
- Bilty fields: Bilty No. (auto-generated: `BILTY-YYYYMMDD-NNNN`), Date, Driver Name, Vehicle Reg, SO No., Delivery No., Material, Loaded Weight, Tare Weight, Gross Weight, Origin, Destination, Supervisor signature field

**DB Write — `bilty_records` table:**
```
bilty_records:
  id                     = UUID (PK)
  assignment_id          = FK → transport_assignments
  bilty_no               = 'BILTY-20261126-0001'   -- sequential per day
  load_type              = 'FULL'
  sap_delivery_document  = from outbound_deliveries
  generated_at           = NOW()
  generated_by           = Supervisor UUID
  file_path              = 'bilty/<assignment_id>/BILTY-20261126-0001.pdf'
  sap_archivelink_posted = false       -- updated after Step 5C
  status                 = 'GENERATED'
```
**Update `transport_assignments`:**
```
transport_assignments SET bilty_id = '<bilty_uuid>', bilty_generated_at = NOW()
WHERE id = ':assignment_id'
```

---

### Step 5B: Partial Load Path — CA Approval Required
**Actor:** Supervisor (flags partial), CA (approves or rejects)  
**Precondition:** `weighbridge_records.is_full_load = false`  
**Action:** System automatically flags partial load; CA must approve before Bilty is generated.

**DB Write:**
```
transport_assignments SET status = 'PARTIAL_PENDING_CA_APPROVAL'

-- Insert approval request
partial_load_approvals:
  id                 = UUID (PK)
  assignment_id      = FK → transport_assignments
  loaded_weight_kg   = weighbridge_records.loaded_net_weight_kg
  expected_weight_kg = weighbridge_records.so_expected_weight_kg
  variance_pct       = weighbridge_records.weight_variance_pct
  partial_reason     = text (Supervisor must enter)
  status             = 'PENDING'
  requested_by       = Supervisor UUID
  requested_at       = NOW()
```
**CA Approval API:**
```http
PATCH /api/v1/partial-load-approvals/:id
Headers:
  Authorization: Bearer <CA_JWT>
  Content-Type: application/json
Body:
{
  "decision": "APPROVED",   -- or "REJECTED"
  "ca_note": "Customer approved partial load. Proceed.",
  "approved_quantity_kg": 18000
}
```
**On CA APPROVED:** Proceed to Step 5A logic (generate Bilty with `load_type = 'PARTIAL'`, using `approved_quantity_kg`).  
**On CA REJECTED:** `transport_assignments.status = 'PARTIAL_REJECTED'`. TA and Supervisor notified. Resolution needed.

**Status Transition:** `LOADED_PARTIAL → PARTIAL_PENDING_CA_APPROVAL → LOADED_PARTIAL_APPROVED` (then Bilty generated)

---

### Step 5C: Post Bilty to SAP ArchiveLink (Attachment on Outbound Delivery)
**Actor:** System (auto-triggered after Bilty generated)  
**Action:** Attempt to attach Bilty PDF to SAP Outbound Delivery document via ArchiveLink.

**[R&D - OPEN — ArchiveLink REST endpoint not verified. ASSUMED pattern:]**
```http
POST http://192.168.1.55:8000/sap/bc/contentserver/sap/cs?
     pVersion=0046&Conttype=<CONTENT_TYPE>&DocId=<DOCUMENT_ID>&
     SapObject=LIKP&ObjectId=<DELIVERY_DOCUMENT_NO>&Archiv=<ARCHIVE_ID>
Headers:
  Authorization: Basic <base64(SAP_USER:SAP_PASSWORD)>
  Content-Type: application/pdf
Body: <raw Bilty PDF bytes>
```
**[ASSUMED — verify content type, `SapObject`, archive ID, and URL pattern with SAP Basis/GOS config]**

**On Success:**
```
bilty_records SET sap_archivelink_posted = true,
                  sap_archive_doc_id = '<returned_doc_id>',
                  sap_posted_at = NOW()
```
**On Failure:** Log error to `system_errors`. Do NOT block delivery flow. Set `sap_archivelink_posted = false`. Manual retry available via admin endpoint. CA alerted.

---

### Step 6: GPS Tracking Starts After Bilty Confirmation
**Actor:** System  
**Action:** After Bilty generated and confirmed, first GPS DEPART event fires (see SOP-03 Step 6). `transport_assignments.status` → `IN_TRANSIT`.  
**Cross-reference:** SOP-03 Step 6 for full GPS event detail.

---

### Step 7: Weight Certificate Storage
**Actor:** System  
**Action:** Weighbridge certificate (physical scan or generated PDF) stored in portal DB and file storage.  
**API/DB Call (Frontend → PODZO Backend — file upload):**
```http
POST /api/v1/weighbridge-records/:id/certificate
Headers:
  Authorization: Bearer <Supervisor_JWT>
  Content-Type: multipart/form-data
Body:
  file: <PDF or image of weighbridge certificate>
```
**DB Write:**
```
weighbridge_records SET
  certificate_file_path = 'certificates/<assignment_id>/WBC-20261126-0042.pdf',
  certificate_uploaded_at = NOW()
WHERE id = ':weighbridge_record_id'
```
**Customer access:** Customer can view weight certificate via portal once delivery arrives (GET from portal DB, role-restricted).

---

## 4. Validations & Business Rules
- **OTP Prerequisite:** Supervisor cannot log arrival or initiate weighbridge until `transport_assignments.otp_verified_at IS NOT NULL`. HTTP 403 if not verified.
- **Weight Tolerance:** Full load threshold = within 2% of SO expected weight. Configurable per customer contract in `contracts.weight_tolerance_pct`.
- **Partial Load Mandatory Field:** `partial_reason` required if `is_full_load = false`. Min 15 characters. HTTP 422 if missing.
- **Bilty Idempotency:** Check `bilty_records` for existing record with same `assignment_id` and `status != 'CANCELLED'` before generating. Return HTTP 409 if found.
- **Weighbridge Sequence:** Cannot generate Bilty if `weighbridge_records` row does not exist for the assignment.
- **Certificate No. Uniqueness:** `weighbridge_certificate_no` must be unique in `weighbridge_records`. Duplicate returns HTTP 409.
- **Partial CA Approval Timeout:** If CA does not approve/reject within 2 hours: escalate alert to Super Admin. Assignment blocked in `PARTIAL_PENDING_CA_APPROVAL` state.
- **SAP ArchiveLink Failure:** Non-blocking. Bilty generation succeeds regardless. ArchiveLink posting is best-effort.

---

## 5. Exception Handling
| Exception | System Action | Manual Resolution |
|---|---|---|
| SAP timeout on SO quantity fetch (Step 2) | Serve quantities from portal DB `sales_order_items`; show banner "SAP offline — quantities from last sync" | Supervisor uses portal quantities; re-sync when SAP available |
| OTP not verified (Supervisor skips) | HTTP 403: "OTP not verified for this assignment" | Supervisor must complete OTP verification first (SOP-03 Step 3) |
| Weighbridge negative net weight (gross < tare) | HTTP 422: "Invalid weights: net weight cannot be negative" | Supervisor re-enters correct readings |
| Partial load CA approval timeout (>2h) | Alert Super Admin; assignment stays blocked | Super Admin resolves or manually approves |
| Bilty PDF generation fails | Log error, return HTTP 500, alert CA; assignment not blocked | Supervisor manually generates Bilty (manual workaround doc) |
| ArchiveLink POST fails | Non-blocking; log, alert CA; set `sap_archivelink_posted = false` | Manual SAP GOS attachment via SAP GUI by CA |
| Certificate file too large (>20MB) | HTTP 413: "Certificate file too large" | Supervisor compresses/scans at lower resolution |
| Duplicate weighbridge certificate number | HTTP 409 with existing record ID | Supervisor verifies correct certificate number |

---

## 6. Rollback / Compensating Actions
- **Cancel Bilty:** `bilty_records.status = 'CANCELLED'` via admin endpoint. Reason required. `transport_assignments.bilty_id` cleared. New Bilty can be generated. SAP ArchiveLink attachment NOT auto-removed if already posted — manual SAP GOS deletion required.
- **Re-weighbridge:** New `weighbridge_records` row (with `is_superseded = true` flag on old row). New row drives Bilty generation.
- **Partial Approval Rejection → Re-load:** `transport_assignments.status = 'AWAITING_RELOAD'`. Supervisor must re-capture weight after physical reload.
- **SAP ArchiveLink:** If posted incorrectly, SAP GOS deletion is manual via SAP GUI transaction (CA + SAP Basis). No PODZO-side rollback for ArchiveLink.

---

## 7. Audit Log
| Event | Table | Logged By |
|---|---|---|
| Arrival logged | `arrival_events` + `audit_log` (event: `SUPERVISOR_ARRIVAL_LOGGED`) | System, actor = Supervisor |
| Weight captured | `weighbridge_records` + `audit_log` (event: `WEIGHT_CAPTURED`) | System, actor = Supervisor |
| Bilty generated | `bilty_records` + `audit_log` (event: `BILTY_GENERATED`) | System, actor = Supervisor |
| Partial load flagged | `partial_load_approvals` + `audit_log` (event: `PARTIAL_LOAD_FLAGGED`) | System, actor = Supervisor |
| CA approves/rejects partial | `partial_load_approvals` + `audit_log` (event: `PARTIAL_LOAD_APPROVED/REJECTED`) | System, actor = CA |
| ArchiveLink post attempt | `audit_log` (event: `ARCHIVELINK_POST_ATTEMPTED`, success/failure) | System |
| Weight certificate uploaded | `weighbridge_records` (certificate fields) + `audit_log` | System, actor = Supervisor |

---

## 8. Test Checklist
- [ ] Supervisor blocked from arrival logging if `otp_verified_at IS NULL` (HTTP 403)
- [ ] SAP SO quantity fetch returns correct values for test SO [VERIFIED API]
- [ ] Weighbridge capture computes `loaded_net_weight_kg = gross - tare` correctly
- [ ] `is_full_load = true` when variance ≤ 2% (test with variance = 1.5%)
- [ ] `is_full_load = false` when variance > 2% (test with variance = 5%)
- [ ] Partial load flags `partial_load_approvals` with status `PENDING`
- [ ] CA approval of partial load triggers Bilty generation
- [ ] CA rejection of partial returns assignment to `PARTIAL_REJECTED` status
- [ ] Bilty document generated with all required fields (verify PDF content)
- [ ] Bilty idempotency: second Bilty generation on same assignment returns HTTP 409
- [ ] ArchiveLink failure is non-blocking (simulate by setting wrong SAP URL)
- [ ] Weight certificate uploaded and stored at correct path
- [ ] Late arrival with no reason returns HTTP 422
- [ ] Late arrival reason stored and TA notified
- [ ] `transport_assignments.status = 'IN_TRANSIT'` after GPS DEPART event post-Bilty
