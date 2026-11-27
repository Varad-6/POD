# SOP-11: Security, Authentication & Role-Based Access Control (RBAC) Matrix

**Module:** Identity Management, Authorization & Role Security  
**Scope:** Company Admin (CA), Transporter Admin (TA), Driver, Supervisor, Customer  
**SAP Clean Core:** Strict authorization checking on BTP layer; SAP authorizations restricted to technical communication user  
**Last Updated:** 2026-11-26

---

## 1. Security Architecture Principles

1. **Principle of Least Privilege:** Users access only the endpoints and data slices strictly necessary for their persona.
2. **Tenant Isolation:** TAs and Customers are strictly isolated; a TA can only inspect orders, drivers, and vehicles assigned to their tenant ID.
3. **Channel-Appropriate Authentication:**
   - **Web Portals (CA, TA, Supervisor, Customer):** OpenID Connect (OIDC) / OAuth 2.0 via SAP BTP XSUAA or Azure AD.
   - **Mobile Drivers (WhatsApp):** Phone number binding + OTP challenge verification (no credentials stored on mobile).
4. **Backend SAP Isolation:** End-users NEVER connect directly to SAP S/4HANA. All calls traverse the BTP CAP service using an audited, least-privilege SAP technical service user (`PODZO_BTP_RFC`).

---

## 2. Personas & Scope Definitions

| Persona | Primary Interface | Authentication Method | Session Lifetime |
|---|---|---|---|
| **Company Admin (CA)** | Desktop Web Portal | Corporate SSO (SAML 2.0 / XSUAA) | 8 Hours |
| **Transporter Admin (TA)** | Desktop/Mobile Web Portal | Email + MFA / XSUAA | 8 Hours |
| **Supervisor** | Industrial Tablet Web Portal | PIN + SSO / XSUAA | 12 Hours (Shift-based) |
| **Driver** | WhatsApp Messaging | Phone Number + Ephemeral OTP | 30 Mins (Per challenge) |
| **Customer** | Customer Portal / Mobile Web | Magic Link / OIDC | 24 Hours |

---

## 3. Role-Based Access Control (RBAC) Matrix

| Operation / Endpoint | CA | TA | Supervisor | Driver | Customer | Notes |
|---|:---:|:---:|:---:|:---:|:---:|---|
| **GET /api/v1/sales-orders** (Fetch from SAP) | ✅ | ❌ | ❌ | ❌ | ❌ | Full SAP order catalog |
| **POST /api/v1/so-distribution** (Distribute to TA) | ✅ | ❌ | ❌ | ❌ | ❌ | Assigns SO to specific TA |
| **GET /api/v1/ta/assignments** | ❌ | ✅ (Own) | ❌ | ❌ | ❌ | Scoped to TA tenant ID |
| **POST /api/v1/ta/acceptance** (Accept/Reject) | ❌ | ✅ (Own) | ❌ | ❌ | ❌ | 4-Hour SLA enforced |
| **POST /api/v1/ta/assign-driver** | ❌ | ✅ (Own) | ❌ | ❌ | ❌ | Binds driver and vehicle |
| **POST /api/v1/ta/driver-change** | ❌ | ✅ (Own) | ❌ | ❌ | ❌ | Requires mandatory reason |
| **POST /api/v1/driver/generate-otp** | ❌ | ❌ | ❌ | ✅ (Own) | ❌ | Via WhatsApp or Trip link |
| **POST /api/v1/supervisor/verify-otp** | ❌ | ❌ | ✅ | ❌ | ❌ | Compares hash |
| **POST /api/v1/supervisor/weighbridge** | ❌ | ❌ | ✅ | ❌ | ❌ | Records gross/tare/net weight |
| **POST /api/v1/supervisor/bilty-generate** | ❌ | ❌ | ✅ | ❌ | ❌ | Triggers Bilty generation |
| **POST /api/v1/telematics/ping** (GPS) | ❌ | ❌ | ❌ | ✅ (Own) | ❌ | Ephemeral trip token |
| **GET /api/v1/telematics/live-track** | ✅ | ✅ (Own) | ✅ (Own) | ❌ | ✅ (Own) | Real-time map view |
| **GET /api/v1/customer/weight-certificate** | ✅ | ✅ (Own) | ✅ | ❌ | ✅ (Own) | Customer verification |
| **POST /api/v1/customer/raise-concern** | ❌ | ❌ | ❌ | ❌ | ✅ (Own) | Quantity/damage dispute |
| **POST /api/v1/pod/upload** (Physical stamp) | ❌ | ❌ | ❌ | ✅ | ✅ (Own) | Signed proof of delivery |
| **POST /api/v1/ca/pod-verification** (Approve/Reject) | ✅ | ❌ | ❌ | ❌ | ❌ | Authorizes billing |
| **POST /api/v1/sap/invoice-park** | ✅ | ❌ | ❌ | ❌ | ❌ | Triggers SAP Billing park |
| **POST /api/v1/sap/invoice-post** | ✅ | ❌ | ❌ | ❌ | ❌ | Releases billing to FI |
| **GET /api/v1/customer/invoices** | ✅ | ❌ | ❌ | ❌ | ✅ (Own) | Parked/Posted invoice view |
| **POST /api/v1/customer/payment** | ❌ | ❌ | ❌ | ❌ | ✅ (Own) | Payment gateway initiation |

---

## 4. Secret & Credential Management

1. **Zero Hardcoded Secrets:** No API keys, passwords, or tokens in source code or git repository.
2. **BTP Credential Store:** SAP RFC passwords, WhatsApp Business tokens, and Webhook secrets managed in SAP BTP Destination Service or SAP Credential Store.
3. **Environment Injection:** Runtime environment variables injected via BTP Cloud Foundry environment or Kubernetes Secrets.
4. **Rotation Schedule:**
   - WhatsApp Access Tokens: Rotated every 60 days.
   - Ephemeral Trip JWTs: 24-hour expiration.
   - SAP RFC Technical User Password: Rotated every 90 days.
