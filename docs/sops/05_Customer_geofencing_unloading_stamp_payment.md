# SOP-05: Customer — Geofencing, Unloading, Match/Mismatch, Physical Stamp & Payment

**Persona:** Customer  
**SAP Clean Core:** Released APIs only.  
**Last Updated:** 2026-11-26

---

## 1. Trigger
Driver enters customer geofence (500m radius of delivery location). Portal notifies Customer automatically.

---

## 2. GET: Supervisor Weight Certificate

| Field | Value |
|---|---|
| Source | Portal DB — `weighbridge_records` JOIN `bilty_records` |
| Filter | `delivery_id = :delivery_id` |
| Returns | Loaded quantity, unit, loading date, weighbridge certificate (PDF/image URL), Bilty number |
| SAP call? | NO — certificate stored in portal DB |
| Access | Customer portal UI (web or mobile) |

**Customer sees:** Material, ordered qty (from SO), loaded qty (from weighbridge), truck details, driver name.

---

## 3. On-Time Delivery → Unloading

Customer accepts driver. Unloading begins.  
**No portal action during unloading.** Customer proceeds to match/mismatch check (§4).

---

## 4. Delay Path: Charges Applied Per Contract

| Field | Value |
|---|---|
| Trigger | Driver arrival time > scheduled window (geofence trigger is late) |
| Source | Portal DB — `delay_events` already created by SOP-03 §9 |
| Customer view | Portal shows delay charge amount and basis (minutes × rate) |
| SAP write | None at this stage — charges added to invoice by CA |

---

## 5. Match / Mismatch Check

Customer compares received quantity against supervisor weight certificate.

### 5a. Match
| Step | Action |
|---|---|
| Condition | Unloaded qty matches loaded qty (within tolerance) |
| Portal write | `delivery_concerns.status = 'MATCHED'` (or no concern raised) |
| Proceed to | Physical stamp (§6) |

### 5b. Mismatch — Raise Concern

| Step | Action |
|---|---|
| 1 | Customer clicks "Raise Concern" |
| 2 | Enters: type of mismatch, actual received qty, remarks |
| 3 | Stored in `delivery_concerns`: `{ delivery_id, raised_by, mismatch_qty, remarks, raised_at, status:'OPEN' }` |
| 4 | Notification sent to CA and TA |

**Concern resolution:**

| Path | Action |
|---|---|
| **Accept** | Customer accepts mismatch (e.g., normal transit loss); `delivery_concerns.status = 'ACCEPTED'`; proceed to physical stamp |
| **Reject** | Customer rejects delivery; `delivery_concerns.status = 'REJECTED'`; CA investigates; delivery may be rescheduled |

---

## 6. POST: Physical Stamp

| Field | Value |
|---|---|
| Trigger | Customer applies physical stamp/signature on POD document |
| Portal action | Customer uploads stamped POD image OR provides digital signature |
| Table | `pod_confirmations`: `{ delivery_id, customer_id, stamp_image_url, confirmed_at, status:'STAMPED' }` |
| SAP write | None at this stage |
| Effect | Unlocks invoice generation flow for CA (SOP-01 §7) |

**POD confirmation record:**
```json
{
  "confirmation_id": "POD-CONF-001",
  "delivery_id": "DEL-2318-001",
  "customer_id": "CUST-001",
  "stamp_image_url": "/uploads/pods/POD-DEL-2318-001-stamped.jpg",
  "confirmed_at": "2026-11-27T16:00:00Z",
  "status": "STAMPED",
  "concern_id": null
}
```

---

## 7. GET: Invoice Parked in SAP (by CA)

| Field | Value |
|---|---|
| Trigger | CA parks invoice in SAP (SOP-01 §7); portal updates `invoices.status = 'PARKED'` |
| Customer action | Customer views parked invoice in PODZO portal |
| Source | Portal DB `invoices` table (synced from SAP billing doc reference) |
| SAP call | `API_BILLING_DOCUMENT_SRV` GET to verify billing doc status [ASSUMED] |
| Entity | `A_BillingDocument` / `A_BillingDocumentItem` |
| Filter | `BillingDocument eq ':billing_doc_id'` |
| Returns | Line items, amounts, due date, billing status |
| Clean-Core | ✅ Released OData V2 [ASSUMED — verify activation] |

**Request:**
```
GET /sap/opu/odata/sap/API_BILLING_DOCUMENT_SRV/A_BillingDocument(':billing_doc_id')
  ?$expand=to_Item
  &$select=BillingDocument,BillingDocumentType,NetAmount,TransactionCurrency,
           BillingDocumentDate,to_Item/BillingDocumentItem,to_Item/Material,to_Item/BilledQuantity
  &$format=json
```

---

## 8. POST: Payment

| Field | Value |
|---|---|
| Trigger | Customer initiates payment via PODZO portal (linked to bank/payment gateway) |
| Portal action | Record payment initiation in `payment_history` table |
| Payment gateway | External (Razorpay/HDFC etc.) — NOT SAP |
| On payment confirmation | Portal calls SAP to record incoming payment [ASSUMED] |
| SAP API | [R&D - OPEN] `API_CUSTOMER_FINANCIAL_FACT_SRV` or `API_OPLACCTGDOC_POST` for incoming payment [ASSUMED] |
| SAP Tables | BKPF, BSEG, BSID (AR open item) |
| Clean-Core | FI-AR incoming payment posting via released API [R&D - OPEN] |

### 8a. Partial Payment POST

| Field | Value |
|---|---|
| Scenario | Customer pays portion of invoice |
| Portal write | `payment_history`: `{ invoice_id, amount_paid, payment_type:'PARTIAL', paid_at, reference_no }` |
| SAP write | Post partial incoming payment against AR open item [R&D - OPEN] |
| Effect | `invoices.payment_status = 'PARTIAL'`; remaining balance shown to customer |

### 8b. Full Payment POST

| Field | Value |
|---|---|
| Scenario | Customer pays full invoice amount |
| Portal write | `payment_history`: `{ invoice_id, amount_paid, payment_type:'FULL', paid_at, reference_no }` |
| SAP write | Clear AR open item fully [R&D - OPEN] |
| Effect | `invoices.payment_status = 'CLEARED'`; delivery cycle complete |

**Payment history record:**
```json
{
  "payment_id": "PAY-001",
  "invoice_id": "INV-2318-001",
  "billing_doc_id": "9000000001",
  "amount_paid": 150000.00,
  "currency": "INR",
  "payment_type": "FULL",
  "paid_at": "2026-11-28T10:00:00Z",
  "payment_gateway_ref": "RZP-ORDER-001",
  "status": "CONFIRMED"
}
```

---

## 9. Error Handling

| Scenario | Action |
|---|---|
| Geofence trigger mismatch | Supervisor manually triggers arrival confirmation |
| Invoice not yet parked | Customer sees "Invoice pending" message; portal polls every 5 min |
| Payment gateway failure | Show error; do NOT mark payment in portal; customer retries |
| SAP AR posting fails | Queue in `sap_outbox`; background retry every 5 min; alert CA |
| Double payment detected | Portal checks `payment_history` for `invoice_id` before accepting |

---

## 10. Env Variables Used

```
SAP_HOST=http://192.168.1.55:8000
SAP_CLIENT=200
SAP_USERNAME=<from secret>
SAP_PASSWORD=<from secret>
GEOFENCE_RADIUS_METERS=500
PAYMENT_GATEWAY_KEY=<from secret>
PAYMENT_GATEWAY_URL=<from secret>
INVOICE_POLL_INTERVAL_SEC=300
```
