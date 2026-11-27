# SOP-03: Driver WhatsApp Flow — Notification, OTP, GPS, Delivery & POD Upload
**Version:** 1.0  **Date:** 2026-11-26  **Status:** DRAFT — Awaiting SAP R&D Verification  
**Actors:** Driver, Supervisor, System  **SAP Module:** SD (read-only context)

---

## 1. Purpose
Document the full driver-side lifecycle from WhatsApp notification receipt through OTP verification, weight loading confirmation, GPS tracking events, geofence arrival, unloading, and POD upload. All data written exclusively to portal DB. No SAP writes occur in this SOP.

---

## 2. Preconditions
- `transport_assignments` record exists with `status = 'DRIVER_NOTIFIED'`
- Driver has an active WhatsApp-registered mobile number stored in `drivers.phone_whatsapp`
- `otp_records` table exists in portal DB with TTL/HMAC fields
- `gps_events` table exists in portal DB
- WhatsApp Business API webhook configured to receive inbound messages at `POST /api/v1/webhooks/whatsapp`
- HMAC secret key stored in `OTP_HMAC_SECRET` env var (server-side only, never exposed to client)
- `contracts` table contains delay rate per hour for each customer/route

---

## 3. Step-by-Step Procedure

### Step 1: WhatsApp Notification Received by Driver (Trigger from SOP-02 Step 4)
**Actor:** System → Driver  
**Action:** Driver receives WhatsApp template message on mobile. Notification contains:
- Driver name
- Delivery document number (SAP Outbound Delivery No. or SO No.)
- Pickup/loading location address
- Vehicle registration number
- Planned departure datetime
- Total cargo weight (kg)
- OTP request instruction: `"Reply CONFIRM to receive your OTP"`

**Data sourced from portal DB (never raw SAP call in driver flow):**
```
drivers.full_name
outbound_deliveries.sap_delivery_document
transport_assignments.pickup_location
vehicles.registration_number
transport_assignments.planned_departure_at
SUM(sales_order_items.net_weight)
```
**DB Write:** `whatsapp_messages` entry with `status = 'SENT'` (see SOP-02 Step 4).

---

### Step 2: OTP Generation — Driver Replies "CONFIRM"
**Actor:** Driver (via WhatsApp), System  
**Action:** Driver replies `CONFIRM` (or taps quick-reply button). WhatsApp webhook fires. Backend generates OTP.

**Webhook Inbound (WhatsApp → PODZO Backend):**
```http
POST /api/v1/webhooks/whatsapp
Headers:
  X-Hub-Signature-256: sha256=<HMAC_signature>
Body (WhatsApp Cloud API webhook payload):
{
  "object": "whatsapp_business_account",
  "entry": [{
    "changes": [{
      "value": {
        "messages": [{
          "from": "<driver_phone>",
          "text": { "body": "CONFIRM" },
          "timestamp": "1732608000",
          "id": "<wa_message_id>"
        }]
      }
    }]
  }]
}
```
**Backend Logic:**
1. Validate webhook signature (`X-Hub-Signature-256`) against `WHATSAPP_WEBHOOK_SECRET`.
2. Lookup `transport_assignments` by `drivers.phone_whatsapp = from_phone` where `status = 'DRIVER_NOTIFIED'`.
3. Generate 6-digit OTP: `crypto.randomInt(100000, 999999).toString()`.
4. Compute HMAC: `HMAC-SHA256(OTP_HMAC_SECRET, assignment_id + ":" + otp + ":" + expires_at_epoch)`.

**DB Write — `otp_records` table:**
```
otp_records:
  id              = UUID (PK)
  assignment_id   = FK → transport_assignments
  driver_id       = FK → drivers
  otp_code        = bcrypt_hash(otp_plaintext)   -- NEVER store plaintext
  otp_hmac        = HMAC value (for integrity verification)
  expires_at      = NOW() + 15 minutes           -- 15-min TTL
  is_used         = false
  attempt_count   = 0
  generated_at    = NOW()
```

**Send OTP via WhatsApp:**
```http
POST https://<WHATSAPP_API_URL>/v17.0/<WHATSAPP_PHONE_NUMBER_ID>/messages
Headers:
  Authorization: Bearer <WHATSAPP_TOKEN>
  Content-Type: application/json
Body:
{
  "messaging_product": "whatsapp",
  "to": "<driver_phone>",
  "type": "text",
  "text": {
    "body": "Your PODZO OTP is: 847291. Valid for 15 minutes. Do not share this code."
  }
}
```
**DB Write — `whatsapp_messages`:**
```
  message_type = 'OTP_DELIVERY'
  status       = 'SENT'
  sent_at      = NOW()
```
**Status Transition:** `DRIVER_NOTIFIED → OTP_GENERATED`

---

### Step 3: OTP Verification by Supervisor at Loading Point
**Actor:** Supervisor (enters OTP received from Driver verbally, into Supervisor's PODZO app)  
**Action:** Supervisor enters the 6-digit OTP in the portal to verify driver identity at loading dock.  
**API/DB Call (Frontend → PODZO Backend):**
```http
POST /api/v1/otp/verify
Headers:
  Authorization: Bearer <Supervisor_JWT>
  Content-Type: application/json
Body:
{
  "assignment_id": "uuid-of-assignment",
  "otp_code": "847291"
}
```
**Backend Validation Logic:**
1. Fetch `otp_records` WHERE `assignment_id = :id` AND `is_used = false` AND `expires_at > NOW()` ORDER BY `generated_at DESC` LIMIT 1.
2. If not found: HTTP 404 `"No valid OTP found. Request driver to regenerate."`.
3. Check `attempt_count >= 5`: HTTP 429 `"Too many attempts. OTP invalidated."` → set `is_used = true`.
4. Verify: `bcrypt.compare(otp_code, otp_records.otp_code)`.
5. Verify HMAC integrity on stored record.
6. On success: set `otp_records.is_used = true`, `otp_records.verified_at = NOW()`, `otp_records.verified_by = supervisor_id`.
7. On failure: increment `attempt_count`; return HTTP 400.

**DB Write on success:**
```
otp_records SET is_used = true, verified_at = NOW(), verified_by_supervisor_id = '<uuid>'
transport_assignments SET otp_verified_at = NOW(), status = 'OTP_VERIFIED'
```
**Status Transition:** `OTP_GENERATED → OTP_VERIFIED`

---

### Step 4: Weight Loading Step — Weighbridge Capture (Supervisor)
**Covered in SOP-04 Step 4.** Cross-reference: Supervisor captures tare weight, gross weight, and loaded weight at weighbridge. Data stored in `weighbridge_records`. After weight capture, Bilty is generated.

---

### Step 5: Bilty Uploaded by Supervisor
**Covered in SOP-04 Step 5.** Cross-reference: Supervisor uploads Bilty document (PDF/image). Stored in portal DB `bilty_records`. **[R&D - OPEN]** Bilty posting to SAP ArchiveLink.

---

### Step 6: GPS Tracking Start Event
**Actor:** System (auto-triggered on driver departure confirmation) or Driver (manual GPS share via WhatsApp)  
**Action:** First GPS event posted when driver departs loading point. This event starts the legal GPS audit trail.  
**API/DB Call (Backend or Driver Mobile → PODZO Backend):**
```http
POST /api/v1/gps-events
Headers:
  Authorization: Bearer <Driver_JWT_or_System_Token>
  Content-Type: application/json
Body:
{
  "assignment_id": "uuid-of-assignment",
  "event_type": "DEPART",
  "latitude": -26.204103,
  "longitude": 28.047305,
  "accuracy_meters": 5.0,
  "source": "MOBILE_GPS",    -- or "WHATSAPP_LOCATION"
  "device_timestamp": "2026-11-26T08:05:00Z"
}
```
**[GPS data is NEVER posted to SAP — no SAP object for GPS. Stored only in portal DB for legal audit.]**

**DB Write — `gps_events` table:**
```
gps_events:
  id              = UUID (PK)
  assignment_id   = FK → transport_assignments (INDEXED)
  event_type      = 'DEPART'   -- enum: DEPART|EN_ROUTE|ARRIVE_CUSTOMER|DEPART_CUSTOMER
  latitude        = decimal(10,7)
  longitude       = decimal(10,7)
  accuracy_meters = decimal(5,1)
  source          = 'MOBILE_GPS'
  device_timestamp= datetime (from driver device — STORED AS-IS for legal)
  server_timestamp= NOW()       -- authoritative timestamp (immutable after write)
  written_by      = actor UUID
  is_immutable    = true        -- flag: no UPDATE/DELETE permitted on this table
  created_at      = NOW()
```
**Update `transport_assignments`:**
```
transport_assignments SET status = 'IN_TRANSIT', departed_at = NOW()
WHERE id = ':assignment_id'
```
**Status Transition:** `OTP_VERIFIED → IN_TRANSIT`

---

### Step 7: EN_ROUTE GPS Events (Periodic)
**Actor:** Driver mobile app / WhatsApp location shares  
**Action:** GPS location updates posted at interval (every 5 minutes via mobile app, or on each WhatsApp location share).  
**API/DB Call:** Same as Step 6 with `event_type = 'EN_ROUTE'`.  
**DB Write:** New row in `gps_events` per event (append-only, never update).  
**Status Transition:** No change — stays `IN_TRANSIT`.

**WhatsApp Location Message Parsing:**
WhatsApp location messages received at webhook have format:
```json
{
  "type": "location",
  "location": {
    "latitude": -26.204103,
    "longitude": 28.047305,
    "name": "Optional place name",
    "address": "Optional address"
  }
}
```
Backend parses `latitude`/`longitude` from this structure and writes `gps_events` with `source = 'WHATSAPP_LOCATION'`.

---

### Step 8: Customer Geofence Entry Detection
**Actor:** System (background geofence checker — runs every 60s or on each GPS event write)  
**Action:** System checks if latest driver GPS coordinates fall within customer delivery geofence boundary. Geofence defined per customer in `customer_geofences` table (`customer_id`, `center_lat`, `center_lng`, `radius_meters`).

**Geofence Check Logic:**
```
Haversine distance(driver_lat, driver_lng, geofence_center_lat, geofence_center_lng) <= radius_meters
```
**On geofence entry:**
1. Write `gps_events` row with `event_type = 'ARRIVE_CUSTOMER'`.
2. Update `transport_assignments SET arrived_at_customer = NOW(), status = 'ARRIVED_CUSTOMER'`.
3. Send WhatsApp notification to customer contact (template: `customer_arrival_notification` with driver name, vehicle reg, ETA, expected weight).
4. Write to `whatsapp_messages`: `message_type = 'CUSTOMER_ARRIVAL_NOTIFICATION'`.
5. Start delay timer: `delay_events INSERT { assignment_id, started_at: NOW(), status: 'ACTIVE' }` — delay charge accumulation begins if unloading not started within contracted free-wait time.

**Status Transition:** `IN_TRANSIT → ARRIVED_CUSTOMER`

---

### Step 9: On-Time vs Wait-For-Unloading (Delay Charges)
**Actor:** System  
**Action:** Monitor time elapsed since `ARRIVE_CUSTOMER` event. Compare against `contracts.free_wait_minutes` for this customer/route.

**DB Read — `contracts` table:**
```sql
SELECT free_wait_minutes, delay_rate_per_hour, currency
FROM contracts
WHERE customer_id = '<customer_id>'
  AND route_id = '<route_id>'    -- or applicable contract scope
  AND effective_date <= NOW()
ORDER BY effective_date DESC LIMIT 1;
```
**Logic:**
- If `(NOW() - arrived_at_customer) > free_wait_minutes`: delay charge accumulation begins.
- Delay charge calculated in SOP-09.
- CA and Customer notified of delay start via portal notification.

---

### Step 10: POD Upload by Driver via WhatsApp
**Actor:** Driver  
**Action:** After delivery and customer stamp, driver photos the POD (Proof of Delivery) document and sends as WhatsApp image/document to PODZO WhatsApp number.

**Webhook Inbound (WhatsApp Image/Document Message):**
```json
{
  "type": "image",
  "image": {
    "id": "<wa_media_id>",
    "mime_type": "image/jpeg",
    "sha256": "<file_hash>"
  },
  "timestamp": "1732608000"
}
```
**Backend Logic:**
1. Identify assignment from `drivers.phone_whatsapp = from_phone` where `status = 'ARRIVED_CUSTOMER'` or `'UNLOADING'`.
2. Download media from WhatsApp Media API:
```http
GET https://graph.facebook.com/v17.0/<wa_media_id>
Headers:
  Authorization: Bearer <WHATSAPP_TOKEN>
```
3. Store file: save to portal file storage (local FS or S3-compatible object store) at path: `pods/<assignment_id>/<timestamp>_pod.<ext>`.
4. Queue for OCR processing: insert into `ocr_queue` table.

**DB Write — `transport_assignments` table:**
```
transport_assignments SET
  pod_uploaded_at    = NOW(),
  pod_time_captured  = device_timestamp_from_wa_message,
  pod_file_path      = 'pods/<assignment_id>/<filename>',
  pod_wa_media_id    = '<wa_media_id>',
  pod_sha256         = '<file_hash>',
  status             = 'POD_UPLOADED'
WHERE id = ':assignment_id'
```
**DB Write — `ocr_queue` table:**
```
ocr_queue:
  id               = UUID
  assignment_id    = FK → transport_assignments
  file_path        = 'pods/<assignment_id>/<filename>'
  status           = 'PENDING'
  created_at       = NOW()
```
**Status Transition:** `ARRIVED_CUSTOMER → POD_UPLOADED`

---

### Step 11: GPS Depart Customer Event
**Actor:** System / Driver  
**Action:** After POD uploaded and unloading confirmed, driver departs customer site. GPS event written.  
**API/DB Call:** POST `/api/v1/gps-events` with `event_type = 'DEPART_CUSTOMER'`.  
**DB Write:** `gps_events` row with `event_type = 'DEPART_CUSTOMER'`, `server_timestamp = NOW()`.  
**Update `transport_assignments`:**
```
transport_assignments SET departed_customer_at = NOW(), status = 'DEPARTED_CUSTOMER'
```
**Status Transition:** `POD_UPLOADED → DEPARTED_CUSTOMER`

---

## 4. Validations & Business Rules
- **OTP TTL:** 15 minutes from generation. After expiry, driver must reply `CONFIRM` again to get a new OTP. Old `otp_records` row marked expired; new row generated.
- **OTP Max Attempts:** 5 wrong attempts → OTP invalidated, driver must regenerate. Logged to `audit_log` as `OTP_LOCKED`.
- **OTP Reuse:** `is_used = true` after first successful verification. Any re-use attempt returns HTTP 409: `"OTP already used."`.
- **GPS Immutability:** No UPDATE or DELETE on `gps_events`. Enforced at DB level via trigger or application policy. All corrections must be new rows with `event_type = 'CORRECTION'` and `corrects_event_id` reference.
- **GPS Source Trust:** `MOBILE_GPS` preferred over `WHATSAPP_LOCATION`. Both accepted. `accuracy_meters` stored; CA can filter by accuracy in map view.
- **POD File Validation:** Accept only `image/jpeg`, `image/png`, `application/pdf`. Max 10MB. Reject others with WhatsApp reply message.
- **Device vs Server Timestamp:** `device_timestamp` stored as-is for legal evidence. `server_timestamp` is authoritative for SLA calculations. Both preserved.
- **Delay Charge Trigger:** Delay charges per SOP-09. CA must approve before adding to invoice.
- **Weight in WhatsApp Notification:** Always read from `sales_order_items.net_weight` sum (from portal DB sync of SAP SO). Never show unverified weight.

---

## 5. Exception Handling
| Exception | System Action | Manual Resolution |
|---|---|---|
| WhatsApp webhook signature invalid | Reject, HTTP 403, log to `security_events` | Check `WHATSAPP_WEBHOOK_SECRET` env var |
| OTP expired (>15 min) | HTTP 400 "OTP expired", prompt regeneration | Driver replies CONFIRM again; new OTP generated |
| GPS unavailable (driver in rural area) | Log `gps_events` with `source = 'UNAVAILABLE'`; use last known position for geofence check | CA manually marks arrival if driver confirms via WhatsApp text |
| POD upload too large (>10MB) | Reject, reply to driver: "File too large, resend under 10MB" | Driver compresses photo and resends |
| WhatsApp media download fails | Retry 3×, 10s intervals; set `ocr_queue.status = 'DOWNLOAD_FAILED'` | Manual: CA downloads from WhatsApp directly and uploads via portal |
| Multiple drivers map to same phone | Log ambiguity error, reject assignment lookup, alert system admin | Deduplicate phone numbers in `drivers` table; ensure uniqueness constraint |
| Geofence coordinates not configured | Skip geofence check; CA notified: "Customer geofence not configured" | Portal admin adds geofence for customer in settings |
| OCR queue processing fails | Retry up to 5×; set status = `OCR_FAILED`; alert CA for manual review | CA reviews POD image manually and enters data |

---

## 6. Rollback / Compensating Actions
- **OTP Invalidation:** Admin endpoint `POST /api/v1/otp/:id/invalidate` sets `is_used = true` with reason. New OTP must be generated.
- **GPS Event Correction:** New `gps_events` row with `event_type = 'CORRECTION'` and reference to incorrect event ID. Original row untouched.
- **POD Replacement:** New POD upload creates new `transport_assignments` POD fields; old `pod_file_path` moved to `pod_history` table. Original file preserved for audit.
- **No SAP writes in this SOP.** No SAP rollback needed.

---

## 7. Audit Log
| Event | Table | Logged By |
|---|---|---|
| OTP generated | `audit_log` (event: `OTP_GENERATED`) + `otp_records` | System |
| OTP verified | `audit_log` (event: `OTP_VERIFIED`) | System, actor = Supervisor |
| OTP failed attempt | `audit_log` (event: `OTP_FAILED`) with attempt count | System |
| GPS event written | `gps_events` (immutable) | System/Driver |
| Geofence triggered | `audit_log` (event: `GEOFENCE_ENTERED`) | System |
| POD uploaded | `audit_log` (event: `POD_UPLOADED`) + `transport_assignments` | System |
| WhatsApp sent | `whatsapp_messages` | System |
| Delay event started | `delay_events` + `audit_log` (event: `DELAY_STARTED`) | System |

---

## 8. Test Checklist
- [ ] WhatsApp webhook signature validation rejects invalid signatures (HTTP 403)
- [ ] Driver CONFIRM reply triggers OTP generation and WhatsApp OTP message delivery
- [ ] OTP is NOT stored as plaintext in DB (verify bcrypt hash in `otp_records.otp_code`)
- [ ] OTP expires after 15 minutes (set `expires_at` to past; verify HTTP 400 response)
- [ ] 5 failed OTP attempts locks OTP (`is_used = true`)
- [ ] OTP reuse after first verification returns HTTP 409
- [ ] GPS DEPART event creates row in `gps_events` and sets `transport_assignments.status = 'IN_TRANSIT'`
- [ ] `gps_events` table rejects UPDATE statements (test via direct SQL or trigger)
- [ ] Haversine geofence logic correctly detects entry within `radius_meters` (unit test)
- [ ] Geofence entry triggers customer WhatsApp notification
- [ ] `delay_events` row created on geofence entry
- [ ] WhatsApp image message triggers POD download and storage
- [ ] POD file saved at correct path: `pods/<assignment_id>/<timestamp>_pod.<ext>`
- [ ] OCR queue entry created on POD upload
- [ ] Oversized POD file (>10MB) rejected with driver reply message
- [ ] `pod_uploaded_at` and `pod_time_captured` both correctly set in `transport_assignments`
- [ ] GPS location WhatsApp message parsed correctly (lat/lng extracted)
- [ ] `DEPART_CUSTOMER` GPS event updates `departed_customer_at` in `transport_assignments`
