# PODZO Architecture & Development Changelog

All notable changes, architectural specifications, prompt updates, and SAP integration activities are documented in this file.

---

## [2026-11-26] — Phase 0–5: SAP Architecture & Standard Operating Procedures

### Summary
Processed 6 handwritten architecture blueprints for the PODZO Transport Logistics & Proof of Delivery platform. Formulated comprehensive SAP S/4HANA Clean-Core integration mapping and authored 11 scenario SOPs covering Company Admin (CA), Transporter Admin (TA), Driver (WhatsApp), Supervisor (Plant/Weighbridge), and Customer personas.

### Architectural Decisions
1. **SAP S/4HANA Clean-Core Pattern:** Zero modifications to ERP core; side-by-side extensions deployed on SAP BTP using Cloud Application Programming (CAP) model and Node.js.
2. **Sales & Distribution (SD) Alignment:** Transitioned target flow from previous procurement/MM (MIRO) paradigm to standard SD Order-to-Cash cycle (VBAK/VBAP → LIKP/LIPS → VBRK/VBRP → FI-AR).
3. **Headless Driver Journey:** Mobile driver interaction conducted entirely via WhatsApp Business API (pings, OTP generation, photo upload) and ephemeral trip tokens; zero native app installation required.
4. **Side-by-Side Data Isolation:** High-volume telematics (GPS every 30s), OTP salts, 4-hour TA acceptance SLA bidding, and weighbridge calibration kept in BTP PostgreSQL database to prevent ERP memory bloat.
5. **Legal Audit Non-Repudiation:** Append-only SHA-256 hashed ledger implemented for telematics waypoints, geofence breaches, and physical customer POD endorsements.

### SAP APIs & Integration Endpoints Touched
- `API_SALES_ORDER_SRV` (OData V2) — `A_SalesOrder`, `A_SalesOrderItem` [VERIFIED]
- `API_BUSINESS_PARTNER` (OData V4/V2) — `A_BusinessPartner`, `to_BusinessPartnerRole` [ASSUMED]
- `API_OUTBOUND_DELIVERY_SRV` (OData V2) — `A_OutboundDelivery`, `A_OutboundDeliveryItem` [ASSUMED]
- `API_BILLING_DOCUMENT_SRV` (OData V2) — `A_BillingDocument`, Create & Release actions [ASSUMED / R&D - OPEN]
- `API_CUSTOMER_FINANCIAL_FACT_SRV` (OData V2) — `A_CustomerFinancialFact` [ASSUMED]
- SAP ArchiveLink / GOS Attachment API — Binary attachment for Bilty & Customer Stamped POD [R&D - OPEN]

### Files Added
- `docs/SAP_Integration_Mapping.xlsx` — 7-sheet master integration workbook (Overview, GET_Mapping, POST_Mapping, Table_Field_Map, Local_DB_Entities, Connection, Gaps_And_Risks)
- `docs/OPEN_QUESTIONS.md` — 12 priority architectural questions and technical gaps catalog
- `docs/README.md` — Master documentation index and traceability matrix
- `docs/sops/01_SO_fetch_distribution_CA.md`
- `docs/sops/02_TA_verification_acceptance_driver_selection.md`
- `docs/sops/03_Driver_WhatsApp_OTP_GPS_POD.md`
- `docs/sops/04_Supervisor_arrival_loading_Bilty_certificate.md`
- `docs/sops/05_Customer_geofencing_unloading_stamp_payment.md`
- `docs/sops/06_CA_POD_verification_invoice_park_post.md`
- `docs/sops/07_WhatsApp_integration_architecture.md`
- `docs/sops/08_GPS_tracking_legal_audit_trail.md`
- `docs/sops/09_Clean_Core_BTP_architecture.md`
- `docs/sops/10_Exception_and_error_handling.md`
- `docs/sops/11_Security_auth_RBAC_matrix.md`
- `change-clean-code/README.md`

### Files Modified
- `.agents/rules/transporter-portal-senior-dev-prompt.md` — Appended standing operating rules (prompt re-read, mandatory CHANGELOG updates, clean-core constraints, test artifact isolation in `/change-clean-code/`).
- `.gitignore` — Added `/change-clean-code/`, test artifact outputs, and cleanup patterns.

---

## [2026-11-26] — BTP Destination S4H_ONPREM & Live SAP Real-Time Connection

### Summary
Connected backend and frontend to the live SAP S/4HANA system using the BTP Destination `S4H_ONPREM`. Successfully conducted live probe and health telemetry verification against `API_SALES_ORDER_SRV` on client 200, confirming end-to-end extraction of 2284+ live sales orders (including SO #2318, 2320, 2321, 2322).

### Architectural Decisions
1. **Destination Alignment:** Bound destination name to `S4H_ONPREM` matching the SAP BTP Cockpit configuration (virtual host `http://ais-21:8000` mapped in SAP Cloud Connector to on-premise host `192.168.1.55:8000`).
2. **Real-Time Health Probe:** Exposed endpoint `GET /api/v3/sap/health` delivering live telemetry (status `CONNECTED`, latency 585ms, host, destination, client).
3. **Resilience Timeout:** Increased OData query timeout from 10s to 15s to support multi-table header/item expands across high-volume ERP datasets.

### SAP APIs & Integration Endpoints Touched
- `API_SALES_ORDER_SRV` (OData V2) — `A_SalesOrder`, `A_SalesOrderItem` [VERIFIED LIVE]
- `/sap/opu/odata/IWFND/CATALOGSERVICE;v=2` [VERIFIED LIVE]
- `API_BUSINESS_PARTNER` [VERIFIED LIVE]

### Files Modified
- `server/services/sap/SAPClient.ts` — Updated default destination to `S4H_ONPREM`, increased timeout to 15s, and implemented `checkHealth()` telemetry probe.
- `server/services/sap/SalesOrderAdapter.ts` — Added `checkSapHealth()` delegation method.
- `server/routes/api_v3.ts` — Added route `GET /api/v3/sap/health`.
- `.env` — Added `SAP_DESTINATION=S4H_ONPREM`.

---

## [2026-11-26] — 20-Day Production Estimation & BRD Excel Delivery

### Summary
Modeled the comprehensive 20-working-day implementation schedule based on the corporate DRC Change Request BRD & Estimation structure (`DRC Change Requests_BRD & Estimation.pdf`). Excluded Saturdays and Sundays as weekend holidays starting Friday, 27 November 2026 through Thursday, 24 December 2026. Front-loaded Days 1–5 with WhatsApp R&D, corporate Meta setup, access granting, and template registrations.

### Deliverables
- Generated [docs/PODZO_WhatsApp_SAP_20Day_Estimation.xlsx](file:///C:/Users/Varad/Documents/GitHub/POD/docs/PODZO_WhatsApp_SAP_20Day_Estimation.xlsx) (and exported to `C:\Users\Varad\Downloads\PODZO_WhatsApp_SAP_20Day_Estimation.xlsx`) with 3 comprehensive sheets: `BRD_Estimation`, `Day_by_Day_Schedule`, and `WhatsApp_RD_Options`.
- Created official markdown specification: [docs/WHATSAPP_20DAY_IMPLEMENTATION_PLAN.md](file:///C:/Users/Varad/Documents/GitHub/POD/docs/WHATSAPP_20DAY_IMPLEMENTATION_PLAN.md).

---

## [2026-11-27] — SAP Cloud Connector & TopBar Live Destination Telemetry

### Summary
Verified successful connectivity test from SAP BTP Cockpit for destination `S4H_ONPREM` through SAP Cloud Connector ("Backend is reachable from the Cloud Connector"). Integrated live real-time connection status badge into the frontend TopBar (`TopBar.tsx`) polling `GET /api/v3/sap/health`, enabling visual verification of destination health, latency, and host parameters.

### Architectural Decisions
1. **Cloud Connector Validation:** Confirmed reverse-invoke TLS tunnel between BTP subaccount `SAP BTP AIS` and on-premise SCC instance mapping virtual host `http://ais-21:8000` to `192.168.1.55:8000`.
2. **Frontend Telemetry Badge:** Added real-time health indicator in `TopBar.tsx` providing visual feedback: 🟢 `SAP Live • S4H_ONPREM (<latency>ms)` with auto-refresh every 60s and on-click re-probe.
3. **Dual Execution Routing:** Backend operates in dual mode—consuming BTP Destination & Connectivity proxy in cloud deployments, and direct LAN route in local development.

### SAP APIs & Integration Endpoints Touched
- `API_SALES_ORDER_SRV` (OData V2) — Live probe verified
- `/api/v3/sap/health` — Live telemetry endpoint active

### Files Modified
- `src/components/TopBar.tsx` — Integrated live SAP connection badge with automated health probe.

---

## [2026-11-27] — Full Playwright E2E Connection Test: TopBar Badge & Live SAP Order Sync

### Summary
Executed automated end-to-end browser and API integration test using Playwright against the live backend (port 3001) and Vite frontend (port 5173). Verified real-time telemetry probe (`/api/v3/sap/health`), Company Admin authentication, TopBar live badge display (`SAP Live • S4H_ONPREM (291ms)`), and live OData extraction from SAP S/4HANA (`API_SALES_ORDER_SRV` with `$expand=to_Item`), successfully populating 104 real sales orders into the React UI grid.

### Test Artifacts Generated
All screenshots, telemetry dumps, and execution logs were isolated under `/change-clean-code/2026-11-27_sap_connection_test/` per governance rules:
- `01_login_page.png` — Authentication portal
- `02_admin_dashboard_topbar.png` — TopBar displaying live green badge
- `03_sales_orders_page.png` — Initial sales order view
- `04_sales_orders_refreshed_live.png` — 104 live sales orders populated from SAP Client 200
- `sap_health_telemetry.json` — Direct latency and status probe
- `e2e_sap_test_report.json` — Step-by-step test execution report with order row assertions
