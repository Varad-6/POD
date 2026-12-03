# PODZO WhatsApp Integration: Single-Page System Touchpoint Sheet

**Purpose:** Comprehensive 1-page master reference for frontend developers, backend developers, and database administrators implementing the WhatsApp driver workflow.

---

## 1. Frontend Views & UI Touchpoints

| # | File Path | User Role | Required UI Changes / Features |
| :-: | :--- | :--- | :--- |
| **1** | `src/views/TransporterPODs.tsx` | **Transporter Admin (TA)** | • **Allocation Desk:** Add "Driver Phone" field in the driver assignment modal.<br/>• **Auto-Trigger:** Displays a WhatsApp icon showing `Notification Dispatched` when TA clicks "Assign Driver & Truck". |
| **2** | `src/views/SupervisorDashboard.tsx` | **Gate Supervisor** | • **Gate Entry Modal:** "Verify Driver WhatsApp OTP" input field (`[ _ _ _ _ _ _ ]`).<br/>• **Status Shift:** Unlocks gate, transitions trip to `VERIFIED` & `LOADING`. |
| **3** | `src/views/DriverDashboard.tsx` | **Driver / Presenter** | • **WhatsApp QR Desk:** Small slide-over drawer to view QR code status & test connectivity.<br/>• **Demo Simulator Button:** One-click fallback button to simulate driver WhatsApp OTP & POD photo upload offline. |
| **4** | `src/views/AdminApprovals.tsx` | **Company Admin** | • **POD Verification Desk:** Displays uploaded POD image with source tag `[📸 WhatsApp Upload]`.<br/>• **Actions:** AI rubber stamp check preview, one-click `Approve & Post to SAP`. |
| **5** | `src/components/TopBar.tsx` | **All Users** | • **Telemetry Badge:** WhatsApp Gateway Status indicator (`WhatsApp: Connected 🟢 / Pairing Needed 🟡`). |

---

## 2. Backend Services & API Routes

| # | File Path | Action Type | Endpoint / Function Description |
| :-: | :--- | :--- | :--- |
| **1** | `server/services/whatsapp/BaileysService.ts` *(New)* | Core Engine | • Initializes open-source WhatsApp multi-device client via WebSocket.<br/>• Exports `sendDispatchTask()`, `sendOtp()`, and `downloadMediaBuffer()`. |
| **2** | `server/routes/whatsapp.ts` *(New)* | Express Router | • `GET /api/v3/whatsapp/qr`: Returns active QR code data-URL for mobile pairing.<br/>• `GET /api/v3/whatsapp/status`: Returns connection state (`CONNECTED` / `WAITING_QR`).<br/>• `POST /api/v3/whatsapp/verify-otp`: Validates driver OTP entered by Gate Supervisor.<br/>• `POST /api/v3/whatsapp/simulate`: Offline demo trigger for presentations. |
| **3** | `server/routes/api_v3.ts` | Endpoint Hook | • **Hook in `POST /so-distributions/:id/allocate`:** When TA assigns driver, calls `BaileysService.sendDispatchTask()` immediately. |
| **4** | `server/services/ocr/OCRService.ts` | Document Pipeline | • Ingests downloaded WhatsApp POD image buffer and runs Anthropic / Python OCR stamp verification. |

---

## 3. Database Tables (SQLite Schema)

### Existing Tables (Columns Referenced / Added)
- **`drivers`**: Uses `id`, `name`, `license_no`, `phone` (format: `+919876543210`), `transporter_id`.
- **`transport_assignments`**: Adds `gate_otp_verified_at` (DATETIME), `pod_source` (TEXT: `'WHATSAPP' | 'PORTAL'`).
- **`so_distributions`**: Tracks `sap_so_no`, `customer_city`, `assigned_qty`.

### New Tables to Create
```sql
-- 1. Driver WhatsApp Authentication & Active Trip Sessions
CREATE TABLE IF NOT EXISTS driver_whatsapp_sessions (
    id TEXT PRIMARY KEY,
    driver_phone TEXT NOT NULL,
    driver_id INTEGER REFERENCES drivers(id),
    sales_order_no TEXT NOT NULL,
    otp_code TEXT NOT NULL,
    otp_generated_at DATETIME NOT NULL,
    otp_expires_at DATETIME NOT NULL,
    otp_verified_at DATETIME,
    is_verified INTEGER DEFAULT 0,
    session_status TEXT DEFAULT 'ASSIGNED' -- ASSIGNED, OTP_SENT, GATE_VERIFIED, POD_UPLOADED
);

-- 2. Audit Trail of all WhatsApp Inbound/Outbound Communications
CREATE TABLE IF NOT EXISTS whatsapp_audit_logs (
    id TEXT PRIMARY KEY,
    phone TEXT NOT NULL,
    sales_order_no TEXT,
    direction TEXT NOT NULL, -- 'OUTBOUND_TASK', 'INBOUND_LOGIN', 'OUTBOUND_OTP', 'INBOUND_POD'
    message_type TEXT NOT NULL, -- 'TEXT', 'IMAGE', 'LOCATION'
    raw_payload TEXT,
    media_path TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## 4. End-to-End Data Flow Reference

$$\text{TA Allocates Driver} \xrightarrow{\text{Trigger}} \text{WhatsApp Task Alert} \xrightarrow{\text{Driver replies LOGIN}} \text{OTP to WhatsApp} \xrightarrow{\text{Supervisor inputs OTP}} \text{Gate Verified} \xrightarrow{\text{Delivery}} \text{Driver sends POD Photo} \xrightarrow{\text{Auto-Saved in DB}} \text{Admin Approves}$$
