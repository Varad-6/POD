# PODZO Documentation Index & Scenario SOPs

**System:** PODZO Transport Logistics & Proof of Delivery Platform  
**Integration Target:** SAP S/4HANA On-Premise 2022/2023  
**Architecture Standard:** SAP Clean Core (Side-by-side BTP Extensions)  
**Last Updated:** 2026-11-26

---

## 1. Documentation Overview

This directory contains the definitive technical specifications, Standard Operating Procedures (SOPs), SAP integration mappings, and architectural designs for the PODZO platform.

| Document | Category | Scope / Description |
|---|---|---|
| [OPEN_QUESTIONS.md](file:///C:/Users/Varad/Documents/GitHub/POD/docs/OPEN_QUESTIONS.md) | Architectural Discovery | Catalog of 12 open architecture items, technical assumptions, and client verification checklist. |
| [SAP_Integration_Mapping.xlsx](file:///C:/Users/Varad/Documents/GitHub/POD/docs/SAP_Integration_Mapping.xlsx) | Interface Specification | 7-sheet master workbook detailing all GET/POST endpoints, field mappings, schemas, and clean core verdicts. |
| [CHANGELOG.md](file:///C:/Users/Varad/Documents/GitHub/POD/docs/CHANGELOG.md) | Governance | Continuous audit log of all architectural changes, prompt updates, and API interactions. |

---

## 2. Standard Operating Procedures (SOPs)

All operational flows derived from the 6 handwritten architecture blueprints are documented below:

| SOP | Title | Primary Persona | Key SAP APIs & Local Systems |
|:---:|---|---|---|
| [01](file:///C:/Users/Varad/Documents/GitHub/POD/docs/sops/01_SO_fetch_distribution_CA.md) | **SO Fetch & Distribution to TA** | Company Admin (CA) | `API_SALES_ORDER_SRV`, `API_BUSINESS_PARTNER`, Portal `so_distributions` |
| [02](file:///C:/Users/Varad/Documents/GitHub/POD/docs/sops/02_TA_verification_acceptance_driver_selection.md) | **TA Verification, Acceptance (4-hr SLA) & Driver Assignment** | Transporter Admin (TA) | Portal `transport_assignments`, `acceptance_forms`, Compliance verification |
| [03](file:///C:/Users/Varad/Documents/GitHub/POD/docs/sops/03_Driver_WhatsApp_OTP_GPS_POD.md) | **Driver WhatsApp Flow, OTP, GPS Start & POD Upload** | Driver | WhatsApp Cloud API, `otp_records`, `gps_events`, `pod_uploads` |
| [04](file:///C:/Users/Varad/Documents/GitHub/POD/docs/sops/04_Supervisor_arrival_loading_Bilty_certificate.md) | **Supervisor Arrival, Loading, Bilty Generation & Certificate** | Supervisor | `API_SALES_ORDER_SRV`, `bilty_records`, Weighbridge integration |
| [05](file:///C:/Users/Varad/Documents/GitHub/POD/docs/sops/05_Customer_geofencing_unloading_stamp_payment.md) | **Customer Geofencing, Unloading, Stamp & Payment** | Customer | Geofence engine, `delivery_concerns`, `API_BILLING_DOCUMENT_SRV`, FI-AR |
| [06](file:///C:/Users/Varad/Documents/GitHub/POD/docs/sops/06_CA_POD_verification_invoice_park_post.md) | **CA POD Verification, Invoice Generation, Park & Post** | Company Admin (CA) | `API_BILLING_DOCUMENT_SRV`, `API_OUTBOUND_DELIVERY_SRV`, FI Accounting |
| [07](file:///C:/Users/Varad/Documents/GitHub/POD/docs/sops/07_WhatsApp_integration_architecture.md) | **WhatsApp Integration Architecture** | Platform Engine | Meta Webhooks, HMAC signatures, OTP engine, Media pipeline |
| [08](file:///C:/Users/Varad/Documents/GitHub/POD/docs/sops/08_GPS_tracking_legal_audit_trail.md) | **GPS Tracking & Legal Audit Trail** | Compliance / Telematics | Telematics ingestion, Geofencing algorithms, 7-year statutory audit log |
| [09](file:///C:/Users/Varad/Documents/GitHub/POD/docs/sops/09_Clean_Core_BTP_architecture.md) | **Clean-Core Extension Architecture on BTP** | Solution Architect | BTP CAP runtime, Cloud Connector, Destination Service, CSRF token flow |
| [10](file:///C:/Users/Varad/Documents/GitHub/POD/docs/sops/10_Exception_and_error_handling.md) | **End-to-End Exception & Error Handling** | System Reliability | Transactional outbox pattern, dead-letter queues, partial shipment handling |
| [11](file:///C:/Users/Varad/Documents/GitHub/POD/docs/sops/11_Security_auth_RBAC_matrix.md) | **Security, Authentication & RBAC Matrix** | Security Architect | Persona permissions, XSUAA/OIDC, secret management, least-privilege matrix |

---

## 3. Architecture Traceability Matrix

| Step in Handwritten Blueprint | Persona | Direction | Operation | Documented In |
|---|---|:---:|---|---|
| CA Dashboard / SO List | CA | GET | Fetch Sales Orders (`API_SALES_ORDER_SRV`) | SOP-01, Sheet 2 (G01) |
| TA Master Details | CA | GET | Fetch Transporters (`API_BUSINESS_PARTNER`) | SOP-01, Sheet 2 (G02) |
| Distribute SO to TA | CA | POST | Assign SO to TA (Portal DB) | SOP-01, Sheet 3 (P01) |
| Review Assignment | TA | GET | Read assigned SOs | SOP-02, Sheet 2 (G03) |
| Driver/Truck Availability | TA | GET | Read verified fleet (Portal DB) | SOP-02, Sheet 2 (G04) |
| 4-Hour Acceptance Form | TA | POST | Accept/Reject distribution | SOP-02, Sheet 3 (P02) |
| Submit Driver/Truck | TA | POST | Assign driver & vehicle | SOP-02, Sheet 3 (P02) |
| Driver Change with Reason | TA | POST | Update driver assignment | SOP-02, Sheet 3 (P03) |
| WhatsApp Notification | Driver | GET | Delivery briefing message | SOP-03, Sheet 2 (G05) |
| OTP Generation | Driver | POST | Generate loading verification OTP | SOP-03, Sheet 3 (P04) |
| Supervisor Arrival Verification | Supervisor | GET/POST | Validate arrival & check OTP | SOP-04, Sheet 2 (G06), Sheet 3 (P05) |
| SO Quantities Verification | Supervisor | GET | Fetch ordered item specs (`VBAP`) | SOP-04, Sheet 2 (G07) |
| Weighbridge Load Recording | Supervisor | POST | Capture gross/tare/net weight | SOP-04, Sheet 3 (P06) |
| Bilty Generation | Supervisor | POST | Generate Lorry Receipt / Bilty | SOP-04, Sheet 3 (P07) |
| Dispatch & GPS Start | Supervisor/Driver | POST | Stream telematics to portal | SOP-03, SOP-04, Sheet 3 (P08) |
| Geofencing & Arrival | Customer | GET | Detect proximity & fetch certificate | SOP-05, Sheet 2 (G08) |
| Delay Demurrage Calculation | Driver/Customer | GET | Compute charges per contract | SOP-03, SOP-05, Sheet 2 (G11) |
| Match / Mismatch Resolution | Customer | POST | Accept / Reject delivery concern | SOP-05, Sheet 3 (P09) |
| Physical Stamp / POD Upload | Customer/Driver | POST | Upload stamped POD image | SOP-03, SOP-05, Sheet 3 (P10) |
| CA POD Verification | CA | POST | Approve (Full/Partial) or Reject | SOP-06, Sheet 3 (P11, P12) |
| Park Billing Document | CA | POST | Create draft billing doc (`VBRK`) | SOP-06, Sheet 3 (P13) |
| Post Billing Document | CA | POST | Release invoice to FI (`BKPF`) | SOP-06, Sheet 3 (P14) |
| Customer Invoice View | Customer | GET | Read parked/posted invoice | SOP-05, Sheet 2 (G09) |
| Customer Payment (Full/Partial) | Customer | POST | Execute payment gateway & sync AR | SOP-05, Sheet 3 (P15) |
