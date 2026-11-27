# SOP-09: Clean-Core Extension Architecture on SAP BTP

**Module:** BTP Architecture, Cloud Connector, Destination Service, Auth & CSRF  
**Scope:** Side-by-side extension pattern, Released APIs, Principal Propagation, Resilience  
**SAP Clean Core:** Strict adherence. Zero modification to ERP core (no Z-tables in S/4, no core enhancements).  
**Last Updated:** 2026-11-26

---

## 1. Clean Core Guiding Principles

1. **Zero Modifications:** No modifications to S/4HANA core objects (no modifications to standard SAP functions, programs, or transactions).
2. **Side-by-Side Extensions on BTP:** All bespoke logic (WhatsApp bots, OTP workflows, geofencing, driver/truck verification, media storage) runs on SAP BTP Node.js/CAP runtime.
3. **Released APIs Only:** All interactions with S/4HANA utilize APIs marked as "Released" in SAP Business Accelerator Hub (OData V2/V4).
4. **Decoupled Life-Cycles:** BTP application and S/4HANA core can be patched, upgraded, and maintained independently without regression risks.

---

## 2. Integration Architecture Topology

```mermaid
flowchart LR
    subgraph BTP["SAP BTP Subaccount (Cloud Foundry / Kyma)"]
        CAP["PODZO CAP Application (Node.js)"]
        DestSrv["BTP Destination Service"]
        XSUAA["SAP Authorization & Trust (XSUAA)"]
        ConnectivitySrv["BTP Connectivity Service"]
    end

    subgraph OnPrem["Corporate Data Center / Private Cloud"]
        SCC["SAP Cloud Connector (SCC)"]
        subgraph S4HANA["SAP S/4HANA On-Premise 2022/2023"]
            ICF["Internet Communication Framework (/sap/opu/odata)"]
            SalesOrderAPI["API_SALES_ORDER_SRV"]
            DeliveryAPI["API_OUTBOUND_DELIVERY_SRV"]
            BPAPI["API_BUSINESS_PARTNER"]
            BillingAPI["API_BILLING_DOCUMENT_SRV"]
        end
    end

    CAP --> DestSrv
    CAP --> ConnectivitySrv
    ConnectivitySrv -->|Mutual TLS Tunnel| SCC
    SCC --> ICF
    ICF --> SalesOrderAPI
    ICF --> DeliveryAPI
    ICF --> BPAPI
    ICF --> BillingAPI
```

---

## 3. SAP Cloud Connector (SCC) Configuration

To expose S/4HANA On-Premise to BTP without opening inbound firewall ports:

1. **Subaccount Binding:** Register SCC instance with BTP Subaccount ID, Region Host (`cf.eu10.hana.ondemand.com`), and technical credentials.
2. **Cloud To On-Premise Mapping:**
   - **Backend Type:** `ABAP System`
   - **Protocol:** `HTTP` (or `HTTPS`)
   - **Internal Host:** `192.168.1.55` : `8000`
   - **Virtual Host:** `s4hana-onprem.internal` : `443` (prevents internal IP leakage)
3. **Accessible Resources (URL Whitelist):**
   - Path: `/sap/opu/odata/sap/API_SALES_ORDER_SRV` | Access Mode: `Path and all sub-paths`
   - Path: `/sap/opu/odata/sap/API_OUTBOUND_DELIVERY_SRV` | Access Mode: `Path and all sub-paths`
   - Path: `/sap/opu/odata4/sap/api_business_partner` | Access Mode: `Path and all sub-paths`
   - Path: `/sap/opu/odata/sap/API_BILLING_DOCUMENT_SRV` | Access Mode: `Path and all sub-paths`
   - Path: `/sap/opu/odata/sap/API_CUSTOMER_FINANCIAL_FACT_SRV` | Access Mode: `Path and all sub-paths`

---

## 4. BTP Destination Configuration

Destination Name: `PODZO_S4HANA_DEST`

```properties
Name=PODZO_S4HANA_DEST
Type=HTTP
URL=http://s4hana-onprem.internal:443
ProxyType=OnPremise
Authentication=BasicAuthentication
User=PODZO_RFC_USER
Password=****************
CloudConnectorVersion=2
sap-client=200
TrustAll=true
HTML5.DynamicDestination=true
WebIDEUsage=odata_gen
```

*(For production environments, `Authentication=PrincipalPropagation` or `OAuth2SAMLBearerAssertion` is used).*

---

## 5. Security & CSRF Token Handling

SAP OData POST/PATCH/DELETE calls strictly enforce CSRF (Cross-Site Request Forgery) protection.

### 5.1 Token Fetch & Cache Algorithm
```typescript
class SAPDestinationClient {
  private csrfToken: string | null = null;
  private cookieJar: string[] = [];
  private tokenExpiry: number = 0;

  async getValidCsrfToken(serviceUrl: string): Promise<{ token: string; cookies: string[] }> {
    if (this.csrfToken && Date.now() < this.tokenExpiry) {
      return { token: this.csrfToken, cookies: this.cookieJar };
    }

    const response = await axios.get(`${serviceUrl}/$metadata`, {
      headers: {
        'X-CSRF-Token': 'Fetch',
        'Authorization': this.getAuthHeader()
      }
    });

    this.csrfToken = response.headers['x-csrf-token'];
    this.cookieJar = response.headers['set-cookie'] || [];
    this.tokenExpiry = Date.now() + (15 * 60 * 1000); // 15-minute TTL

    return { token: this.csrfToken!, cookies: this.cookieJar };
  }

  async executePost(serviceUrl: string, entitySet: string, payload: any) {
    const { token, cookies } = await this.getValidCsrfToken(serviceUrl);

    try {
      return await axios.post(`${serviceUrl}/${entitySet}`, payload, {
        headers: {
          'X-CSRF-Token': token,
          'Cookie': cookies.join('; '),
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
    } catch (err: any) {
      // If 403 Forbidden due to stale CSRF token, invalidate and retry once
      if (err.response?.status === 403 && err.response.headers['x-csrf-token'] === 'Required') {
        this.csrfToken = null;
        const fresh = await this.getValidCsrfToken(serviceUrl);
        return await axios.post(`${serviceUrl}/${entitySet}`, payload, {
          headers: {
            'X-CSRF-Token': fresh.token,
            'Cookie': fresh.cookies.join('; '),
            'Content-Type': 'application/json'
          }
        });
      }
      throw err;
    }
  }
}
```

---

## 6. Clean-Core Extension Classification Matrix

| Integration Scenario | Core S/4 Action | Clean-Core Mechanism | Fallback / R&D Path |
|---|---|---|---|
| **SO Read** | Read Header & Items | `API_SALES_ORDER_SRV` (Released OData V2) | None required (Active) |
| **Transporter Lookup** | Read Vendor/BP | `API_BUSINESS_PARTNER` (Released OData V4) | Read LFA1 via custom CDS if V4 unmounted |
| **Delivery Tracking** | Read Status & Lines | `API_OUTBOUND_DELIVERY_SRV` (Released OData V2) | Custom CAP side-by-side model |
| **Bilty Attachment** | Attach to Delivery | ArchiveLink / GOS Attachment API | Object store reference in BTP table |
| **POD Document** | Store signed proof | ArchiveLink / GOS Attachment API | BTP Object Store + SAP note URL link |
| **Invoice Park** | Create draft invoice | `API_BILLING_DOCUMENT_SRV` | BAPI_BILLINGDOC_CREATEMULTIPLE wrapper |
| **Invoice Post** | Release to FI | `API_BILLING_DOCUMENT_SRV` execute action | Custom CDS-RAP action via Developer Extensibility |
| **Payment Status** | Query AR Open Items | `API_CUSTOMER_FINANCIAL_FACT_SRV` | Read BSID/BSAD via side-by-side CDS view |
