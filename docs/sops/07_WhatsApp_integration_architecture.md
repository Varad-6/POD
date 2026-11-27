# SOP-07: WhatsApp Integration Architecture — Webhooks, Templates, OTP Engine & Media

**Module:** WhatsApp Business API Integration  
**Scope:** Inbound/Outbound messaging, Webhooks, OTP Engine, Media pipeline (Bilty, POD)  
**SAP Clean Core:** Non-SAP component; communicates only with Portal DB and storage  
**Last Updated:** 2026-11-26

---

## 1. Architecture Overview

The PODZO WhatsApp integration enables headless driver interactions without installing dedicated mobile apps. It acts as the operational bridge between the driver and the PODZO core platform.

```mermaid
flowchart TD
    MetaCloud["Meta WhatsApp Cloud API / Twilio"] -->|POST Webhook event| WebhookEndpoint["POST /api/v1/whatsapp/webhook"]
    WebhookEndpoint --> SignatureVerify["HMAC SHA256 Signature Verification"]
    SignatureVerify --> Router["WhatsApp Event Router"]
    
    Router -->|CONFIRM text| OTPEngine["OTP Generation Service"]
    Router -->|Inbound Image| MediaPipeline["Media Processing Pipeline"]
    Router -->|Location Ping| GPSParser["GPS Location Ingestion"]
    
    OTPEngine -->|Store Hash| DB_OTP[("otp_records")]
    OTPEngine -->|Outbound Send| MetaCloud
    MediaPipeline -->|Store Cloud/Local| Storage["Media Storage (/public/uploads)"]
    MediaPipeline -->|Metadata Record| DB_POD[("pod_uploads / bilty_records")]
```

---

## 2. Inbound Webhook Handling

### 2.1 Verification Request (GET)
Meta sends a challenge to verify webhook ownership during configuration.
- Query parameters: `hub.mode`, `hub.challenge`, `hub.verify_token`
- Logic:
  ```typescript
  if (req.query['hub.mode'] === 'subscribe' && req.query['hub.verify_token'] === process.env.WHATSAPP_VERIFY_TOKEN) {
    return res.status(200).send(req.query['hub.challenge']);
  }
  return res.status(403).send('Forbidden');
  ```

### 2.2 Event Ingestion (POST)
- Header verification: `X-Hub-Signature-256` computed with `WHATSAPP_APP_SECRET`.
- Idempotency check: Extract `entry[0].changes[0].value.messages[0].id` (WAG-ID).
- Deduplication: Check Redis or `whatsapp_messages` table by `message_id`. Return HTTP 200 immediately to avoid re-deliveries.

---

## 3. Approved Message Templates

WhatsApp Business API mandates pre-approved templates for business-initiated conversations.

### Template 1: Delivery Assignment Notification
- **Template Name:** `podzo_delivery_assigned_v1`
- **Category:** `UTILITY`
- **Language:** `en_US` / `hi` (Hindi)
- **Body Text:**
  > "Hello {{1}}, you have a new delivery assignment {{2}}. Loading point: {{3}}. Truck: {{4}}. Scheduled cargo: {{5}} {{6}}. Reply CONFIRM to generate your loading OTP."
- **Parameters:**
  1. Driver Name
  2. Delivery Number
  3. Warehouse / Plant location
  4. Vehicle Registration
  5. Quantity
  6. UoM (e.g., KG)

### Template 2: OTP Transmission
- **Template Name:** `podzo_otp_dispatch_v1`
- **Category:** `AUTHENTICATION`
- **Body Text:**
  > "Your PODZO Loading Verification OTP is {{1}}. Valid for 30 minutes. Present this to Supervisor at {{2}}."

### Template 3: POD Delivery Acknowledgement
- **Template Name:** `podzo_pod_received_v1`
- **Category:** `UTILITY`
- **Body Text:**
  > "POD received for Delivery {{1}} at {{2}}. CA verification is in progress. Thank you."

---

## 4. OTP Generation & Verification Engine

1. **Generation:**
   - Cryptographically secure 6-digit random number: `crypto.randomInt(100000, 999999)`.
   - Salt & Hash: SHA-256 hash stored in `otp_records.otp_hash`.
   - Salt stored per record.
   - TTL: 30 minutes (`expires_at = now() + interval '30 minutes'`).
   - Rate limit: Max 3 OTP requests per delivery assignment per 15 minutes.

2. **Verification (Supervisor Entry):**
   - Supervisor inputs 6 digits on portal UI.
   - Server re-hashes entered code with record salt and compares in constant time (`crypto.timingSafeEqual`).
   - On match: sets `status = 'USED'`, `used_at = now()`.
   - On failure: increments `attempt_count`. If `attempt_count >= 3`, locks record and requires TA intervention.

---

## 5. Media Pipeline (POD & Bilty Capture)

1. **Inbound Image Webhook:**
   - Meta sends media ID in payload: `messages[0].image.id`.
   - Download workflow:
     1. `GET https://graph.facebook.com/v19.0/{media-id}` with Bearer token → returns temporary download URL.
     2. Stream download image binary into memory buffer.
     3. Verify MIME type (`image/jpeg`, `image/png`, `application/pdf`).
     4. Sanitize and save to `/uploads/pods/{delivery_id}_{timestamp}_{uuid}.jpg`.
2. **Metadata Persistence:**
   - Write to `pod_uploads`:
     - `delivery_id`
     - `driver_id`
     - `file_path`
     - `file_size_bytes`
     - `mime_type`
     - `sha256_checksum`
     - `received_timestamp`
3. **Async Trigger:**
   - Push event to OCR worker queue for auto-extraction of stamps, signatures, and weights.

---

## 6. Environment Variables

```env
WHATSAPP_API_URL=https://graph.facebook.com/v19.0
WHATSAPP_PHONE_NUMBER_ID=109283746592834
WHATSAPP_BUSINESS_ACCOUNT_ID=9823746283746
WHATSAPP_ACCESS_TOKEN=<vault_secret>
WHATSAPP_APP_SECRET=<vault_secret>
WHATSAPP_VERIFY_TOKEN=<vault_secret>
OTP_TTL_MINUTES=30
OTP_MAX_ATTEMPTS=3
```
