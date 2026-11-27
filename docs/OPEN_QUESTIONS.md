# PODZO Architecture — Open Questions & Technical Gaps

**Document Status:** ACTIVE — Phase 0 Discovery Requirement  
**Date:** 2026-11-26  
**Audience:** SAP Solution Architect, S/4HANA Basis Team, Client Lead

---

## 1. Overview
This document catalogs all open architecture questions, unverified integration endpoints, and technical assumptions identified during analysis of the 6 handwritten architecture diagrams for PODZO. Each item is classified by impact, current assumption, and required client/SAP confirmation.

---

## 2. Priority Open Questions

| ID | Persona / Flow | Question | Current Assumption | Required Confirmation / Action | Clean-Core Impact |
|---|---|---|---|---|---|
| **Q01** | Global | Exact SAP S/4HANA release and Support Package level (e.g., 2022 FPS02, 2023 Initial)? | S/4HANA On-Premise 2022/2023 | Basis team to provide `System -> Status` component versions. | Determines available OData V4 services vs V2. |
| **Q02** | CA / Invoice | Is `API_BILLING_DOCUMENT_SRV` activated in `/IWFND/MAINT_SERVICE`? Does it support separate Park vs Post? | `[ASSUMED]` Activated. Park creates preliminary doc; Post releases to FI. | Check transaction `/IWFND/MAINT_SERVICE` for service status. | If not supporting Park, requires BAPI wrapper or custom CAP RAP action. |
| **Q03** | Supervisor / Bilty | Which SAP document stores the Bilty attachment? Is SAP ArchiveLink / GOS activated for Outbound Delivery (`LIKP`)? | `[R&D - OPEN]` Bilty PDF attached to `LIKP` via GOS/ArchiveLink. | Verify ArchiveLink content repository (OAC0/OAC3) for object type `LIKP`. | Clean core if using standard ArchiveLink HTTP services. |
| **Q04** | CA / Distribution | Does CA distribution write an assignment record into SAP (e.g., Forwarding Agent partner on `VBPA` or status on `LIKP`), or is it strictly portal DB? | `[ASSUMED]` Portal DB only (`so_distributions` table). No SAP write for initial distribution. | Confirm if SAP Sales Order partner functions must reflect selected Transporter Admin. | None if kept in portal DB. Custom extension if written to SAP. |
| **Q05** | Driver / POD | How should the physical stamped POD image be attached to SAP? ArchiveLink on `LIKP`, or BTP Object Store with URL reference? | `[R&D - OPEN]` Stored in BTP Object Store; URL / reference passed to SAP GOS. | Business confirmation on whether SAP users need to view image directly inside GUI/Fiori. | Archiving via standard SAP ArchiveLink is clean core compliant. |
| **Q06** | Customer / Payment | For customer payment recording (Full/Partial), which SAP module/API receives the posting? Is it FI-AR incoming payment (`API_OPLACCTGDOC_POST`) or read-only reconciliation via `API_CUSTOMER_FINANCIAL_FACT_SRV`? | `[ASSUMED]` Customer pays via portal gateway; PODZO reconciles by reading open items via `API_CUSTOMER_FINANCIAL_FACT_SRV`. | Confirm whether PODZO posts the accounting document directly or an external bank interface does it. | Direct FI posting requires released accounting API. |
| **Q07** | TA / Driver Master | Is SAP Transportation Management (TM) or Fleet Management deployed, or is driver/vehicle master data purely portal-managed? | `[ASSUMED: No TM]` Driver and truck master data live strictly in portal DB (`drivers`, `vehicles`). | Confirm whether vehicles exist as SAP PM Equipment (`API_EQUIPMENT_SRV`). | Keeping in portal DB avoids complex TM integration. |
| **Q08** | Driver / GPS | What specific statutory retention and format requirements apply to legal GPS coordinate tracking (e.g., AIS-140 compliance, GST E-Way Bill audit rules)? | Retention: 90 days hot, 7 years cold audit log. Streaming frequency: 30s. | Legal/compliance review of contractual requirements. | Portal DB only; no SAP clean core impact. |
| **Q09** | CA / Rejection | When CA rejects a POD, what status or reason code is posted back to SAP? | `[R&D - OPEN]` Update delivery header text or delivery block on `LIKP`. | Confirm required SAP status changes upon POD rejection. | Depends on whether delivery block is released for editing via API. |
| **Q10** | Connectivity | Has the BTP Subaccount and Cloud Connector instance been provisioned and paired with the S/4HANA instance at `192.168.1.55:8000`? | `[ASSUMED]` S/4HANA reachable via Cloud Connector virtual host; Basic auth used for POC. | BTP Administrator to provide subaccount ID and Cloud Connector location ID. | Infrastructure pre-requisite. |
| **Q11** | Master Data | Are Transporter Admins set up as Vendors (`LFA1`), Business Partners with Supplier role (`BUT000`/`FLVN01`), or Customer partners? | `[ASSUMED]` Business Partner (`API_BUSINESS_PARTNER`) with Carrier/Forwarding Agent role. | Provide sample TA master record from S/4HANA. | Governs exact OData entity and filter syntax. |
| **Q12** | Currency & Taxes | What are the operating currencies and tax engines (GST/VAT) applicable to the deployment? | INR for domestic transport; standard GST tax codes on billing items. | Financial controller to confirm tax procedure (e.g., TAXINJ/TAXINN). | Governs payload fields for Billing Document creation. |

---

## 3. Next Steps
1. Review this document during the next SAP Technical Architecture alignment meeting.
2. Update status from `[ASSUMED]` or `[R&D - OPEN]` to `[VERIFIED]` once confirmed by the basis/functional leads.
