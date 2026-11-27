# SOP-02: Transporter Admin Verification, Acceptance Form, Driver & Truck Assignment
**Version:** 1.0  **Date:** 2026-11-26  **Status:** DRAFT — Awaiting SAP R&D Verification  
**Actors:** Transporter Admin (TA), Company Admin (CA)  **SAP Module:** SD (read-only via portal)

---

## 1. Purpose
TA receives a distributed Sales Order, completes the verification checklist and acceptance form within the 4-hour SLA window, selects a driver and truck, triggers WhatsApp notification to the driver, and handles driver-change scenarios. All writes are portal DB only — no SAP writes in this SOP.

---

## 2. Preconditions
- SO has been distributed by CA (`so_distributions.status = 'PENDING_ACCEPTANCE'`)
- `sla_deadline` is in the future (not expired)
- TA is authenticated in PODZO portal (JWT present, role = `TRANSPORTER_ADMIN`)
- Portal DB tables populated: `drivers`, `vehicles`, `vehicle_insurance`, `driver_licenses`, `transport_assignments`, `verification_checklists`, `so_distributions` exist
- WhatsApp Business API credentials configured in backend environment (`WHATSAPP_API_URL`, `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`)
- Drivers and vehicles are master data maintained in portal DB (not in SAP)

---

## 3. Step-by-Step Procedure

### Step 1: TA Views Distributed Sales Order
**Actor:** Transporter Admin  
**Action:** TA logs in and sees incoming distribution notification. Navigates to "My Distributions" queue.  
**API/DB Call (Frontend → PODZO Backend):**
```http
GET /api/v1/distributions?transporter_admin_id=<TA_UUID>&status=PENDING_ACCEPTANCE
Headers:
  Authorization: Bearer <TA_JWT>
```
**DB Read:**
```sql
SELECT d.*, so.sap_sales_order_id, so.sold_to_party, so.ship_to_party,
       so.requested_delivery, so.net_amount, so.currency,
       soi.material, soi.requested_qty, soi.qty_unit, soi.net_weight
FROM so_distributions d
JOIN sales_orders so ON so.sap_sales_order_id = d.sap_sales_order_id
JOIN sales_order_items soi ON soi.sap_sales_order_id = d.sap_sales_order_id
WHERE d.transporter_admin_id = '<TA_UUID>'
  AND d.status = 'PENDING_ACCEPTANCE'
ORDER BY d.sla_deadline ASC;
```
**Response:** List of pending distributions with SO details, SLA countdown (seconds remaining = `sla_deadline - NOW()`).  
**Status Transition:** N/A (read only)

---

### Step 2: TA Completes Verification Checklist
**Actor:** Transporter Admin  
**Action:** TA reviews and ticks off mandatory compliance documents before accepting. Each check is a boolean flag stored in portal DB.  
**API/DB Call (Frontend → PODZO Backend):**
```http
POST /api/v1/verification-checklists
Headers:
  Authorization: Bearer <TA_JWT>
  Content-Type: application/json
Body:
{
  "distribution_id": "uuid-of-distribution",
  "vehicle_id": "uuid-of-vehicle",         -- selected before checklist
  "driver_id": "uuid-of-driver",           -- selected before checklist
  "vehicle_insurance_valid": true,
  "driver_license_valid": true,
  "vehicle_roadworthy_cert_valid": true,
  "dangerous_goods_permit_valid": true,    -- if applicable
  "cross_border_permit_valid": false,      -- if applicable
  "notes": "Insurance expires 2027-03-01"
}
```
**DB Write — `verification_checklists` table:**
```
verification_checklists:
  id                           = UUID (PK)
  distribution_id              = FK → so_distributions
  vehicle_id                   = FK → vehicles
  driver_id                    = FK → drivers
  vehicle_insurance_valid      = boolean
  driver_license_valid         = boolean
  vehicle_roadworthy_cert_valid= boolean
  dangerous_goods_permit_valid = boolean
  cross_border_permit_valid    = boolean
  notes                        = text
  checked_by_ta_id             = TA user UUID
  checked_at                   = NOW()
  created_at                   = NOW()
```
**Validation:** `vehicle_insurance_valid` AND `driver_license_valid` AND `vehicle_roadworthy_cert_valid` must all be `true` before TA can proceed to acceptance form. If any is `false`, block acceptance and prompt TA to resolve.

---

### Step 3A (YES PATH): TA Submits Acceptance Form
**Actor:** Transporter Admin  
**Action:** TA accepts the SO, confirms driver, truck, and planned departure datetime.  
**API/DB Call (Frontend → PODZO Backend):**
```http
POST /api/v1/transport-assignments
Headers:
  Authorization: Bearer <TA_JWT>
  Content-Type: application/json
Body:
{
  "distribution_id": "uuid-of-distribution",
  "sap_sales_order_id": "0000012345",
  "driver_id": "uuid-of-driver",
  "vehicle_id": "uuid-of-vehicle",
  "planned_departure_at": "2026-11-26T08:00:00Z",
  "acceptance_decision": "ACCEPTED",
  "acceptance_notes": ""
}
```
**DB Write — `transport_assignments` table:**
```
transport_assignments:
  id                   = UUID (PK)
  distribution_id      = FK → so_distributions
  sap_sales_order_id   = FK → sales_orders
  driver_id            = FK → drivers
  vehicle_id           = FK → vehicles
  transporter_admin_id = TA UUID
  planned_departure_at = datetime (from payload)
  acceptance_decision  = 'ACCEPTED'
  acceptance_notes     = text
  accepted_at          = NOW()
  status               = 'DRIVER_NOTIFIED'  -- set after WhatsApp triggers (Step 4)
  created_at           = NOW()
```
**Update `so_distributions`:**
```
so_distributions SET status = 'ACCEPTED', accepted_at = NOW()
WHERE id = 'uuid-of-distribution'
```
**Update `sales_orders`:**
```
sales_orders SET portal_status = 'ASSIGNED'
WHERE sap_sales_order_id = '0000012345'
```
**Status Transition:** `PENDING_ACCEPTANCE → ACCEPTED → ASSIGNED`  
**Idempotency:** Check `transport_assignments` for existing record with same `distribution_id` and `acceptance_decision = 'ACCEPTED'`. Return HTTP 409 if found.

---

### Step 3B (NO PATH): TA Rejects — Reassign to Next TA
**Actor:** Transporter Admin  
**Action:** TA cannot fulfil the order. Rejects with mandatory reason. CA is notified immediately.  
**API/DB Call (Frontend → PODZO Backend):**
```http
POST /api/v1/transport-assignments
Headers:
  Authorization: Bearer <TA_JWT>
  Content-Type: application/json
Body:
{
  "distribution_id": "uuid-of-distribution",
  "sap_sales_order_id": "0000012345",
  "acceptance_decision": "REJECTED",
  "rejection_reason": "No available vehicle for this route on requested date"
}
```
**DB Write — `transport_assignments` table:**
```
transport_assignments:
  id                   = UUID (PK)
  distribution_id      = FK → so_distributions
  sap_sales_order_id   = FK → sales_orders
  transporter_admin_id = TA UUID
  acceptance_decision  = 'REJECTED'
  rejection_reason     = text (mandatory, min 10 chars)
  accepted_at          = NULL
  created_at           = NOW()
```
**Update `so_distributions`:**
```
so_distributions SET status = 'REJECTED', rejected_at = NOW(), rejection_reason = '<text>'
WHERE id = 'uuid-of-distribution'
```
**Update `sales_orders`:**
```
sales_orders SET portal_status = 'OPEN'
WHERE sap_sales_order_id = '0000012345'
```
**Post-action:** System notifies CA via portal notification: `"TA [name] rejected SO [id]: [reason]. Re-distribution required."` CA must manually select new TA and redistribute (see SOP-01 Step 4).  
**Status Transition:** `PENDING_ACCEPTANCE → REJECTED → OPEN` (SO returns to distributable pool)

---

### Step 4: WhatsApp Notification Sent to Driver
**Actor:** System (triggered immediately after Step 3A acceptance)  
**Action:** Backend sends WhatsApp template message to driver's registered mobile number.  
**API/DB Call (Backend → WhatsApp Business API):**
```http
POST https://<WHATSAPP_API_URL>/v17.0/<WHATSAPP_PHONE_NUMBER_ID>/messages
Headers:
  Authorization: Bearer <WHATSAPP_TOKEN>
  Content-Type: application/json
Body:
{
  "messaging_product": "whatsapp",
  "to": "<driver_phone_number>",
  "type": "template",
  "template": {
    "name": "driver_assignment_notification",
    "language": { "code": "en" },
    "components": [{
      "type": "body",
      "parameters": [
        { "type": "text", "text": "<driver_name>" },
        { "type": "text", "text": "<sap_delivery_document_no>" },
        { "type": "text", "text": "<pickup_location>" },
        { "type": "text", "text": "<vehicle_registration>" },
        { "type": "text", "text": "<planned_departure_datetime>" },
        { "type": "text", "text": "<total_weight_kg>" }
      ]
    }]
  }
}
```
**Data sources for payload (all from portal DB):**
- `driver_name` ← `drivers.full_name`
- `sap_delivery_document_no` ← `outbound_deliveries.sap_delivery_document` (or SO number if delivery not yet created in SAP)
- `pickup_location` ← `transport_assignments.pickup_location` or SO `ShipToParty` address
- `vehicle_registration` ← `vehicles.registration_number`
- `planned_departure_datetime` ← `transport_assignments.planned_departure_at`
- `total_weight_kg` ← sum of `sales_order_items.net_weight`

**DB Write — `whatsapp_messages` table (after successful API call):**
```
whatsapp_messages:
  id              = UUID
  assignment_id   = FK → transport_assignments
  recipient_type  = 'DRIVER'
  recipient_phone = driver phone
  message_type    = 'DRIVER_ASSIGNMENT_NOTIFICATION'
  wa_message_id   = WhatsApp API message ID (from response)
  status          = 'SENT'
  sent_at         = NOW()
```
**Update `transport_assignments`:**
```
transport_assignments SET status = 'DRIVER_NOTIFIED', driver_notified_at = NOW()
WHERE id = '<assignment_id>'
```
**Status Transition:** `ACCEPTED → DRIVER_NOTIFIED`

---

### Step 5: Driver Change Flow
**Actor:** Transporter Admin  
**Action:** After initial assignment (status = `DRIVER_NOTIFIED` or `IN_PROGRESS`), TA requests a driver change due to driver unavailability, illness, etc.  
**Precondition:** Assignment status must NOT be `GOODS_ISSUED` or beyond.  
**API/DB Call (Frontend → PODZO Backend):**
```http
PATCH /api/v1/transport-assignments/:assignment_id/driver-change
Headers:
  Authorization: Bearer <TA_JWT>
  Content-Type: application/json
Body:
{
  "new_driver_id": "uuid-of-new-driver",
  "new_vehicle_id": "uuid-of-new-vehicle",   -- optional if only driver changes
  "change_reason": "Original driver reported sick",
  "changed_by_ta_id": "uuid-of-TA"
}
```
**DB Write — `driver_change_log` table:**
```
driver_change_log:
  id                 = UUID (PK)
  assignment_id      = FK → transport_assignments
  previous_driver_id = old driver UUID (from current assignment)
  new_driver_id      = new driver UUID
  previous_vehicle_id= old vehicle UUID
  new_vehicle_id     = new vehicle UUID (nullable if unchanged)
  change_reason      = text (mandatory)
  changed_by_ta_id   = TA UUID
  changed_at         = NOW()
```
**Update `transport_assignments` (overwrite — latest assignment always current):**
```
transport_assignments SET
  driver_id  = new_driver_id,
  vehicle_id = new_vehicle_id (if changed),
  status     = 'DRIVER_CHANGED',
  updated_at = NOW()
WHERE id = ':assignment_id'
```
**Post-action:**
1. Send WhatsApp cancellation to previous driver (template: `driver_assignment_cancelled`).
2. Send WhatsApp notification to new driver (same template as Step 4 with updated vehicle/details).
3. Write 2 entries to `whatsapp_messages`.
4. CA notified via portal of driver change event.  
**Status Transition:** `DRIVER_NOTIFIED → DRIVER_CHANGED → DRIVER_NOTIFIED` (after new driver notified)

---

## 4. Validations & Business Rules
- **4-Hour SLA Enforcement:** If `so_distributions.sla_deadline < NOW()` when TA attempts acceptance, return HTTP 400: `"SLA expired. Contact CA to re-distribute."` CA must reset distribution.
- **Checklist Prerequisite:** `transport_assignments` POST is blocked unless `verification_checklists` record exists for the same `distribution_id` with all three mandatory flags = `true`.
- **Driver Availability:** Backend checks `transport_assignments` for `driver_id` with status NOT IN `('COMPLETED', 'CANCELLED')` before assignment. If conflict found, return HTTP 409: `"Driver already assigned to active delivery."`.
- **Vehicle Availability:** Same conflict check for `vehicle_id`.
- **Rejection Reason Mandatory:** `rejection_reason` min 10 characters. Blank/null rejected with HTTP 422.
- **Driver Change Allowed:** Only when `transport_assignments.status` IN `('DRIVER_NOTIFIED', 'DRIVER_CHANGED', 'DEPARTED')`. NOT allowed after `ARRIVED_CUSTOMER` or beyond.
- **Vehicle Insurance Expiry:** Backend checks `vehicle_insurance.expiry_date >= CURRENT_DATE` before allowing checklist `vehicle_insurance_valid = true`. Auto-flag if expired.
- **Driver License Expiry:** Backend checks `driver_licenses.expiry_date >= CURRENT_DATE`.

---

## 5. Exception Handling
| Exception | System Action | Manual Resolution |
|---|---|---|
| SLA expired before TA accepts | HTTP 400, block acceptance, notify CA | CA manually re-distributes to new TA |
| WhatsApp API call fails (Step 4) | Retry 3×, 10s intervals; if all fail: set `transport_assignments.status = 'WHATSAPP_FAILED'`; alert CA and TA | CA/TA contacts driver by alternate means; manually mark as notified via admin endpoint |
| Driver already assigned | HTTP 409 with conflicting `assignment_id` | TA selects different driver or waits for other delivery completion |
| Checklist missing (TA skips Step 2) | HTTP 422: "Verification checklist required before acceptance" | TA completes checklist first |
| Verification doc expired (auto-detected) | Block checklist submission, return field-level error on expired doc | TA uploads renewed document to portal; system re-validates expiry |
| TA submits acceptance after rejection | HTTP 409: "Acceptance already rejected; distribution must be re-issued by CA" | CA re-distributes fresh |
| Driver change after GOODS_ISSUED | HTTP 400: "Driver change not allowed after goods issue" | Escalate to CA; manual exception process |

---

## 6. Rollback / Compensating Actions
- **Cancel Assignment (pre-departure):** CA or TA can POST to `/api/v1/transport-assignments/:id/cancel` with reason. Sets `transport_assignments.status = 'CANCELLED'`, `so_distributions.status = 'CANCELLED'`, `sales_orders.portal_status = 'OPEN'`. Triggers WhatsApp cancellation to driver.
- **Un-accept (before driver notified):** Only Super Admin. Reverts `so_distributions.status` to `PENDING_ACCEPTANCE`, deletes `transport_assignments` record, logs to `audit_log`.
- **No SAP writes in this SOP.** No SAP rollback needed.

---

## 7. Audit Log
| Event | Table | Logged By |
|---|---|---|
| Checklist submitted | `audit_log` (event: `VERIFICATION_CHECKLIST_SUBMITTED`) | System, actor = TA |
| SO accepted by TA | `audit_log` (event: `SO_ACCEPTED`) | System, actor = TA |
| SO rejected by TA | `audit_log` (event: `SO_REJECTED`) | System, actor = TA |
| Driver assigned | `audit_log` (event: `DRIVER_ASSIGNED`) | System, actor = TA |
| WhatsApp sent | `whatsapp_messages` table | System |
| Driver changed | `audit_log` (event: `DRIVER_CHANGED`) + `driver_change_log` | System, actor = TA |
| Assignment cancelled | `audit_log` (event: `ASSIGNMENT_CANCELLED`) | System, actor = CA/TA |

---

## 8. Test Checklist
- [ ] TA receives distribution notification in portal after CA distributes
- [ ] SLA countdown displays correctly (seconds remaining = `sla_deadline - NOW()`)
- [ ] Acceptance blocked when SLA has expired (test with past `sla_deadline`)
- [ ] Acceptance blocked when checklist not completed (simulate missing checklist)
- [ ] Acceptance blocked when vehicle insurance expired (set `expiry_date` to yesterday in test)
- [ ] Successful acceptance writes to `transport_assignments` with `status = 'DRIVER_NOTIFIED'`
- [ ] `so_distributions.status` updates to `ACCEPTED` on successful acceptance
- [ ] `sales_orders.portal_status` updates to `ASSIGNED` on successful acceptance
- [ ] WhatsApp message sent with correct driver/vehicle/delivery details
- [ ] WhatsApp failure triggers retry and fallback `status = 'WHATSAPP_FAILED'`
- [ ] Rejection sets SO back to `OPEN` and notifies CA
- [ ] Driver conflict check prevents double-assignment of active driver
- [ ] Driver change writes to `driver_change_log` with old/new IDs
- [ ] Driver change triggers cancellation WA to old driver and new WA to new driver
- [ ] Driver change blocked when status = `GOODS_ISSUED` (HTTP 400)
- [ ] Idempotency: second acceptance POST on same distribution returns HTTP 409
