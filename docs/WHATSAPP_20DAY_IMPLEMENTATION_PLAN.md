# PODZO — 20-Day Production Implementation Plan & BRD Estimation

**Baseline:** 1 Full-Stack Developer + SAP Integration Architect  
**Total Timeline:** 20 Working Days (4 Calendar Weeks)  
**Start Date:** Friday, 27 November 2026  
**End Date:** Thursday, 24 December 2026  
**Holidays:** Every Saturday & Sunday (8 total non-working weekend days)  
**Associated Excel Sheet:** [docs/PODZO_WhatsApp_SAP_20Day_Estimation.xlsx](file:///C:/Users/Varad/Documents/GitHub/POD/docs/PODZO_WhatsApp_SAP_20Day_Estimation.xlsx) (and exported to `C:\Users\Varad\Downloads\PODZO_WhatsApp_SAP_20Day_Estimation.xlsx`)

---

## 1. Executive Summary & DRC Alignment

Modeled after the enterprise **DRC Change Request BRD & Estimation** framework (`DRC Change Requests_BRD & Estimation.pdf`), this plan allocates:
* **Week 1 (Days 1–5 | 25.0%):** Dedicated WhatsApp R&D, Provider Benchmarking, Corporate Account Setup, Phone Number Whitelisting, and Access Granting.
* **Week 2 (Days 6–10 | 25.0%):** WhatsApp Secure Webhook Infrastructure, Driver Session Engine, Salted OTP Generator & Supervisor Gate Verification.
* **Week 3 (Days 11–15 | 25.0%):** Inbound WhatsApp Media Pipeline (POD photo ingestion), Supervisor Weighbridge Loading, Bilty Generation & SAP SD GET/POST API SMRO Wiring.
* **Week 4 (Days 16–20 | 25.0%):** Customer 500m Geofencing, Unloading Match/Mismatch Dispute, End-to-End Persona Testing, Clean Code Purge & SAP BTP Production Deployment.

---

## 2. Master Work Package & BRD Estimation Matrix

| Sr. No | Work Package / Change Request Description | Business Domain | Status / Remarks | Days | Weeks | Schedule (Dates) | 4-Week Milestone | Weightage |
|---|---|---|---|:---:|:---:|:---:|:---:|:---:|
| **WP 1.1** | WhatsApp Provider R&D & Architecture Matrix (Meta Cloud vs Twilio vs Gupshup vs Local QR Gateway) | WhatsApp R&D & Discovery | Feasibility check completed. Architecture matrix finalized. | 1.0 | 0.2 | 27-Nov (Fri) | Milestone 1 (Week 1) | 5.0% |
| **WP 1.2** | Meta Business Manager Setup & Dedicated Corporate Phone Number Procurement | Access Granting & Telephony | Corporate KYC submission & dedicated SIM reservation. | 1.0 | 0.2 | 30-Nov (Mon) | Milestone 1 (Week 1) | 5.0% |
| **WP 1.3** | System User Permanent Token Generation & Webhook Endpoint Whitelisting | Security & API Setup | System User created; permissions granted; secrets stored. | 1.0 | 0.2 | 01-Dec (Tue) | Milestone 1 (Week 1) | 5.0% |
| **WP 1.4** | WhatsApp Message Template Submissions (`podzo_delivery_assigned`, `podzo_otp_dispatch`, `podzo_pod_received`) | Compliance & Messaging | Pre-approved utility/authentication templates registered. | 1.0 | 0.2 | 02-Dec (Wed) | Milestone 1 (Week 1) | 5.0% |
| **WP 1.5** | End-to-End Sandbox Connectivity Verification & Driver Inbound Message Simulation | Connectivity & Sandbox | Two-way chat ping & response confirmed in sandbox. | 1.0 | 0.2 | 03-Dec (Thu) | Milestone 1 (Week 1) | 5.0% |
| **WP 2.1** | Secure Webhook Ingestion Endpoint (`/api/v1/whatsapp/webhook`, HMAC SHA-256, Idempotency) | WhatsApp Core Service | Replay protection & payload signature verification active. | 1.0 | 0.2 | 04-Dec (Fri) | Milestone 2 (Week 2) | 5.0% |
| **WP 2.2** | Driver Conversation State Machine (Trip briefing, language routing & quick-reply engine) | Driver Experience (WhatsApp) | Stateful chat session tracking from assignment to delivery. | 1.0 | 0.2 | 07-Dec (Mon) | Milestone 2 (Week 2) | 5.0% |
| **WP 2.3** | Cryptographic OTP Generation Engine (6-digit, Salted SHA-256, 30m TTL, Retries in `otp_records`) | Security & Authentication | Salted hash stored in portal DB; OTP sent to driver. | 1.0 | 0.2 | 08-Dec (Tue) | Milestone 2 (Week 2) | 5.0% |
| **WP 2.4** | Supervisor Gate Arrival & OTP Verification Screen on Portal UI | Plant & Supervisor Portal | Supervisor validates OTP against hash; 3-strike lock. | 1.0 | 0.2 | 09-Dec (Wed) | Milestone 2 (Week 2) | 5.0% |
| **WP 2.5** | Transporter Admin Compliance Check & 4-Hour Assignment Acceptance SLA Form | Transporter Logistics Portal | 4-hr timer enforced; driver/truck swap with reason audit. | 1.0 | 0.2 | 10-Dec (Thu) | Milestone 2 (Week 2) | 5.0% |
| **WP 3.1** | Inbound WhatsApp Media Pipeline (POD photo binary download, hashing & cataloging) | Media Pipeline & Storage | Downloads binary from Meta Graph; saves to `/uploads/pods`. | 1.0 | 0.2 | 11-Dec (Fri) | Milestone 3 (Week 3) | 5.0% |
| **WP 3.2** | Supervisor Weighbridge Loading Screen, Tolerance Check & Statutory Bilty PDF | Loading & Statutory Docs | Gross/Tare/Net scale entry; tolerance check; Bilty PDF. | 1.0 | 0.2 | 14-Dec (Mon) | Milestone 3 (Week 3) | 5.0% |
| **WP 3.3** | Company Admin Live Sales Order Sync & Distribution (`API_SALES_ORDER_SRV` on `S4H_ONPREM`) | SAP SD Integration (GET) | Live fetch verified on Client 200; distribution to TAs. | 1.0 | 0.2 | 15-Dec (Tue) | Milestone 3 (Week 3) | 5.0% |
| **WP 3.4** | Company Admin POD Review & Approval (Approve Full/Partial or Reject with Reason) | CA Logistics Verification | Review WhatsApp photo; updates SAP delivery quantity. | 1.0 | 0.2 | 16-Dec (Wed) | Milestone 3 (Week 3) | 5.0% |
| **WP 3.5** | SAP SD Billing Document Park & Post to FI (`API_BILLING_DOCUMENT_SRV` on `S4H_ONPREM`) | SAP Billing & Accounting | Creates draft invoice (Park); releases accounting (Post). | 1.0 | 0.2 | 17-Dec (Thu) | Milestone 3 (Week 3) | 5.0% |
| **WP 4.1** | Customer 500m Geofencing Engine, Telematics Tracking & Delay Demurrage Rating | Telematics & Demurrage | 30s GPS pings; geofence arrival; auto delay charges. | 1.0 | 0.2 | 18-Dec (Fri) | Milestone 4 (Week 4) | 5.0% |
| **WP 4.2** | Customer Site Unloading Inspection, Weight Certificate & Match/Mismatch Dispute | Customer Portal | Customer verifies weight cert; accepts/rejects shortages. | 1.0 | 0.2 | 21-Dec (Mon) | Milestone 4 (Week 4) | 5.0% |
| **WP 4.3** | End-to-End Persona Integration Testing across all 5 Personas & Error Injection | Quality Assurance & UAT | Full flow: CA -> TA -> Driver -> Supervisor -> Customer. | 1.0 | 0.2 | 22-Dec (Tue) | Milestone 4 (Week 4) | 5.0% |
| **WP 4.4** | Repository Cleanup (Clean code, obsolete test removal, git rm chore execution) | Repo Hygiene & Governance | Execute approved `CLEANUP_PLAN.md`; purge 259 files (~15MB). | 1.0 | 0.2 | 23-Dec (Wed) | Milestone 4 (Week 4) | 5.0% |
| **WP 4.5** | BTP Cloud Connector Final Configuration, Destination Binding & Production Go-Live | Production Deployment | Final deployment on SAP BTP Cloud Foundry/Kyma. | 1.0 | 0.2 | 24-Dec (Thu) | Milestone 4 (Week 4) | 5.0% |
| **Subtotal** | **WhatsApp Integration & Core Feature Development (Days 1–15)** | — | **Milestones 1 – 3** | **15.0** | **3.0** | **27-Nov to 17-Dec** | — | **75.0%** |
| **Subtotal** | **Customer Journey, Testing, Cleanup & Deployment (Days 16–20)** | — | **Milestone 4** | **5.0** | **1.0** | **18-Dec to 24-Dec** | — | **25.0%** |
| **TOTAL** | **PODZO PRODUCTION PROJECT ESTIMATION** | — | **20 Working Days (4 Weeks)** | **20.0** | **4.0** | **27-Nov to 24-Dec** | **4 Milestones** | **100.0%** |

---

## 3. Calendar View with Holiday Schedule

```
NOVEMBER / DECEMBER 2026 CALENDAR:
Fri 27-Nov [DAY 01] -> WP 1.1: Provider R&D Matrix
Sat 28-Nov [HOLIDAY] - Weekend Rest
Sun 29-Nov [HOLIDAY] - Weekend Rest
Mon 30-Nov [DAY 02] -> WP 1.2: Meta Business Manager Setup
Tue 01-Dec [DAY 03] -> WP 1.3: Access Granting & Token Whitelist
Wed 02-Dec [DAY 04] -> WP 1.4: Message Template Submissions
Thu 03-Dec [DAY 05] -> WP 1.5: Sandbox Echo Verification (Week 1 Complete)
-------------------------------------------------------------------------
Fri 04-Dec [DAY 06] -> WP 2.1: Secure Webhook Receiver
Sat 05-Dec [HOLIDAY] - Weekend Rest
Sun 06-Dec [HOLIDAY] - Weekend Rest
Mon 07-Dec [DAY 07] -> WP 2.2: Driver State Machine
Tue 08-Dec [DAY 08] -> WP 2.3: Cryptographic OTP Engine
Wed 09-Dec [DAY 09] -> WP 2.4: Supervisor Gate Verification
Thu 10-Dec [DAY 10] -> WP 2.5: TA Compliance & 4-Hr SLA (Week 2 Complete)
-------------------------------------------------------------------------
Fri 11-Dec [DAY 11] -> WP 3.1: Inbound WhatsApp Media Pipeline
Sat 12-Dec [HOLIDAY] - Weekend Rest
Sun 13-Dec [HOLIDAY] - Weekend Rest
Mon 14-Dec [DAY 12] -> WP 3.2: Weighbridge Loading & Bilty PDF
Tue 15-Dec [DAY 13] -> WP 3.3: SAP Sales Order Live Sync (S4H_ONPREM)
Wed 16-Dec [DAY 14] -> WP 3.4: CA POD Review & SAP Delivery Update
Thu 17-Dec [DAY 15] -> WP 3.5: SAP SD Billing Document Park & Post (Week 3 Complete)
-------------------------------------------------------------------------
Fri 18-Dec [DAY 16] -> WP 4.1: Customer 500m Geofencing & Demurrage
Sat 19-Dec [HOLIDAY] - Weekend Rest
Sun 20-Dec [HOLIDAY] - Weekend Rest
Mon 21-Dec [DAY 17] -> WP 4.2: Customer Unloading & Dispute Resolution
Tue 22-Dec [DAY 18] -> WP 4.3: End-to-End Persona Testing & UAT
Wed 23-Dec [DAY 19] -> WP 4.4: Repo Cleanup (CLEANUP_PLAN.md Execution)
Thu 24-Dec [DAY 20] -> WP 4.5: Final BTP Deployment & Production Handover (Go-Live)
```
