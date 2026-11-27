# SOP-01: Sales Order Fetch from SAP & Distribution to Transporter Admin
**Version:** 1.0  **Date:** 2026-11-26  **Status:** DRAFT — Awaiting SAP R&D Verification  
**Actors:** Company Admin (CA)  **SAP Module:** SD (Sales & Distribution)

---

## 1. Purpose
Fetch open Sales Orders from SAP S/4HANA via OData, persist them in the PODZO portal DB, and distribute them to the appropriate Transporter Admin (TA). Establishes the starting event for the PODZO order-to-cash logistics execution cycle.

---

## 2. Preconditions
- SAP S/4HANA On-Prem reachable at `http://192.168.1.55:8000`, Client 200
- Environment variables set: `SAP_HOST`, `SAP_CLIENT`, `SAP_USER`, `SAP_PASSWORD`
- Portal DB tables `sales_orders`, `sales_order_items`, `outbound_deliveries`, `so_distributions` exist and are migrated
- CA is authenticated in PODZO portal (JWT or session cookie present)
- OData service `API_SALES_ORDER_SRV` is activated in SAP via `/IWFND/MAINT_SERVICE` **[VERIFIED — used in `SAPClient.ts`]**

---

## 3. Step-by-Step Procedure

### Step 1: CA Opens Sales Order List in PODZO Portal
**Actor:** Company Admin  
**Action:** Navigates to "Sales Orders" dashboard page; portal frontend calls backend API to retrieve open SOs.  
**API/DB Call (Backend → SAP):**
```http
GET http://192.168.1.55:8000/sap/opu/odata/sap/API_SALES_ORDER_SRV/A_SalesOrder
    ?$filter=OverallSDProcessStatus eq 'A' or OverallSDProcessStatus eq 'B'
    &$expand=to_Item,to_Item/to_ScheduleLine
    &$select=SalesOrder,SalesOrderType,SoldToParty,ShipToParty,CreationDate,
             RequestedDeliveryDate,TransactionCurrency,NetAmount,OverallSDProcessStatus,
             to_Item/SalesOrderItem,to_Item/Material,to_Item/RequestedQuantity,
             to_Item/RequestedQuantityUnit,to_Item/NetAmount,to_Item/ItemWeightUnit,
             to_Item/ProductNetWeight
    &$format=json
    &sap-client=200
Headers:
  Authorization: Basic <base64(SAP_USER:SAP_PASSWORD)>
  Accept: application/json
```
**[VERIFIED — `API_SALES_ORDER_SRV` / `A_SalesOrder` confirmed in codebase `SAPClient.ts`]**  
**Response:** JSON array of SalesOrder objects with expanded line items.  
**DB Write:** None yet (read-only display step).  
**Status Transition:** N/A  

> **Filter Logic:** `OverallSDProcessStatus`:  
> - `A` = Not yet processed (open)  
> - `B` = Partially processed  
> - `C` = Fully processed (exclude)  
> - `D` = Not relevant (exclude)  
> **[ASSUMED — verify exact enum values in live system]**

---

### Step 2: Backend Persists Fetched SOs to Portal DB (Upsert / Idempotency)
**Actor:** System (PODZO backend Node.js)  
**Action:** On successful SAP response, upsert each Sales Order and line item into local DB. Do NOT overwrite `distribution_status` if already `DISTRIBUTED`.

**DB Write — `sales_orders` table:**
```
sales_orders:
  sap_sales_order_id   = SalesOrder (PK, natural key)
  sales_order_type     = SalesOrderType
  sold_to_party        = SoldToParty
  ship_to_party        = ShipToParty
  creation_date        = CreationDate (parse SAP /Date(epoch)/ format)
  requested_delivery   = RequestedDeliveryDate
  currency             = TransactionCurrency
  net_amount           = NetAmount
  sap_status           = OverallSDProcessStatus
  portal_status        = 'OPEN'                   -- set only on INSERT; never overwrite
  fetched_at           = NOW()
  updated_at           = NOW()
```

**DB Write — `sales_order_items` table:**
```
sales_order_items:
  id                   = UUID (PK)
  sap_sales_order_id   = SalesOrder (FK → sales_orders)
  item_no              = SalesOrderItem
  material             = Material
  requested_qty        = RequestedQuantity
  qty_unit             = RequestedQuantityUnit
  net_amount           = NetAmount
  net_weight           = ProductNetWeight
  weight_unit          = ItemWeightUnit
  updated_at           = NOW()
```

**Idempotency Rule:** Use `INSERT ... ON CONFLICT (sap_sales_order_id) DO UPDATE SET sap_status=EXCLUDED.sap_status, net_amount=EXCLUDED.net_amount, fetched_at=EXCLUDED.fetched_at WHERE sales_orders.portal_status NOT IN ('DISTRIBUTED','IN_TRANSIT','DELIVERED','CLOSED')`.

**Status Transition:** INSERT → `portal_status = OPEN`

---

### Step 3: CA Views Outbound Delivery Data Linked to SO (Optional Pre-Distribution Check)
**Actor:** Company Admin  
**Action:** CA optionally drills into an SO to view associated Outbound Delivery details before distributing.  
**API/DB Call (Backend → SAP):**
```http
GET http://192.168.1.55:8000/sap/opu/odata/sap/API_OUTBOUND_DELIVERY_SRV/A_OutbDeliveryHeader
    ?$filter=SalesOrder eq '<SalesOrderNo>'
    &$expand=to_DeliveryDocumentItem
    &$select=DeliveryDocument,ActualGoodsMovementDate,ShippingPoint,
             DeliveryDocumentType,OverallDeliveryStatus,
             to_DeliveryDocumentItem/DeliveryDocumentItem,
             to_DeliveryDocumentItem/ActualDeliveryQuantity,
             to_DeliveryDocumentItem/Material
    &$format=json
    &sap-client=200
Headers:
  Authorization: Basic <base64(SAP_USER:SAP_PASSWORD)>
  Accept: application/json
```
**[ASSUMED — `API_OUTBOUND_DELIVERY_SRV` / `A_OutbDeliveryHeader` not yet verified in live system]**  
**Response:** Outbound delivery header + items.  
**DB Write — `outbound_deliveries` table:**
```
outbound_deliveries:
  id                        = UUID (PK)
  sap_delivery_document     = DeliveryDocument (natural key, UNIQUE)
  sap_sales_order_id        = FK → sales_orders
  actual_goods_movement_date= ActualGoodsMovementDate
  shipping_point            = ShippingPoint
  delivery_type             = DeliveryDocumentType
  sap_delivery_status       = OverallDeliveryStatus
  updated_at                = NOW()
```
**Status Transition:** N/A (reference data population)

---

### Step 4: CA Selects Transporter Admin and Distributes SO
**Actor:** Company Admin  
**Action:** CA selects one or more SOs from the list → clicks "Distribute" → selects target Transporter Admin from dropdown (populated from portal DB `transporter_admins` table) → confirms.  
**API/DB Call (Frontend → PODZO Backend):**
```http
POST /api/v1/distributions
Headers:
  Authorization: Bearer <CA_JWT>
  Content-Type: application/json
Body:
{
  "sap_sales_order_id": "0000012345",
  "transporter_admin_id": "uuid-of-TA",
  "distribution_note": "Urgent — 4hr SLA",
  "distributed_by_ca_id": "uuid-of-CA"
}
```
**DB Write — `so_distributions` table (portal DB only — no SAP write at this step):**
```
so_distributions:
  id                    = UUID (PK)
  sap_sales_order_id    = FK → sales_orders
  transporter_admin_id  = FK → transporter_admins
  distributed_by_ca_id  = FK → users (CA)
  distribution_note     = text
  distributed_at        = NOW()
  sla_deadline          = NOW() + 4 hours      -- 4-hr acceptance SLA
  status                = 'PENDING_ACCEPTANCE'
  created_at            = NOW()
```
**Update `sales_orders`:**
```
sales_orders SET portal_status = 'DISTRIBUTED', distributed_at = NOW()
WHERE sap_sales_order_id = '0000012345'
```
**Status Transition:** `OPEN → DISTRIBUTED`

**Idempotency Rule:** Check `so_distributions` for existing active record with same `sap_sales_order_id` and status `PENDING_ACCEPTANCE` or `ACCEPTED` before inserting. Return HTTP 409 with existing distribution ID if found.

---

### Step 5: Audit Log Entry Written
**Actor:** System  
**Action:** Write audit event immediately after successful distribution.  
**DB Write — `audit_log` table:**
```
audit_log:
  id             = UUID
  event_type     = 'SO_DISTRIBUTED'
  entity_type    = 'SalesOrder'
  entity_id      = sap_sales_order_id
  actor_id       = CA user UUID
  actor_role     = 'CA'
  metadata       = JSON { transporter_admin_id, distribution_id, sla_deadline }
  created_at     = NOW()
```

---

### Step 6: Error Handling — SAP Timeout / Unavailable
**Actor:** System  
**Action:** If SAP OData call in Step 1 times out (> 30s) or returns HTTP 5xx:
1. Check if `sales_orders` table has records fetched within last 60 minutes (`fetched_at > NOW() - INTERVAL 60 min`).
2. If yes → serve stale cache with response header `X-Data-Source: cache` and `X-Cache-Age: <seconds>`.
3. If no fresh cache → return HTTP 503 to frontend with message: `"SAP unavailable. Sales Order list could not be refreshed. Last sync: <fetched_at>."`
4. Write to `system_errors` table: `{ error_type: 'SAP_TIMEOUT', service: 'API_SALES_ORDER_SRV', occurred_at: NOW() }`.
5. Alert CA via portal notification banner (do NOT block workflow if cache is available).

---

## 4. Validations & Business Rules
- **Duplicate Distribution:** A Sales Order with `portal_status = 'DISTRIBUTED'` or beyond cannot be re-distributed. CA must un-distribute (manual admin action with reason) before re-assigning.
- **4-Hour SLA:** `sla_deadline = distributed_at + 4 hours`. Portal triggers reminder notification to TA at T+3h if no acceptance. Escalation alert to CA at T+4h if still unaccepted.
- **SAP Status Mapping:** Only SOs with `OverallSDProcessStatus` in `['A', 'B']` are eligible for distribution. Status `C` (Complete) must not be distributed.
- **Multi-Item SOs:** All items in `to_Item` expansion must be persisted before distribution is allowed.
- **Currency:** Store `TransactionCurrency` in `sales_orders`. All amount calculations in portal use this currency. No currency conversion in portal.
- **Pagination:** SAP OData returns max 1000 records by default. Use `$skip` and `$top` for pagination if SO volume exceeds 1000. Backend must loop until response `value` array length < `$top`.

---

## 5. Exception Handling
| Exception | System Action | Manual Resolution |
|---|---|---|
| SAP returns HTTP 401 | Log error, return 503 to CA, trigger admin alert | Verify `SAP_USER`/`SAP_PASSWORD` env vars; check user lock in SAP SU01 |
| SAP returns HTTP 403 (CSRF on GET — unlikely) | Log warning, retry once with `X-CSRF-Token: Fetch` header | Check SAP ICM/security settings |
| SAP returns HTTP 404 | Service not activated. Log, return 503 | Activate `API_SALES_ORDER_SRV` in `/IWFND/MAINT_SERVICE` |
| SAP returns HTTP 500 | Log full response body, write to `system_errors`, return 503 | Check SAP ST22 for ABAP dump; SAP Basis team investigation |
| OData parse error (unexpected schema) | Log raw response, skip malformed record, continue batch | Review SAP service version; check if service was upgraded |
| DB write failure (upsert) | Rollback transaction, do not confirm distribution to CA | Check DB connection, table locks, disk space |
| Duplicate distribution attempt | Return HTTP 409 with existing `distribution_id` | CA reviews existing distribution status before re-attempt |
| TA not found in `transporter_admins` table | Return HTTP 400: "Invalid Transporter Admin" | CA selects valid TA; portal admin adds TA to master data |

---

## 6. Rollback / Compensating Actions
- **Un-Distribute (Manual Admin):** CA or Super Admin sets `so_distributions.status = 'CANCELLED'`, sets `sales_orders.portal_status = 'OPEN'`. Requires audit log entry with reason. Only allowed if TA has NOT yet accepted (`so_distributions.status = 'PENDING_ACCEPTANCE'`).
- **Re-Fetch SO from SAP:** CA can manually trigger a forced re-fetch (bypasses cache) for a specific SO by calling `GET /api/v1/sales-orders/:id/sync` which calls SAP and upserts.
- **No SAP rollback required** — Step 1–4 involve no SAP writes. All writes are portal DB only.

---

## 7. Audit Log
| Event | Table | Logged By |
|---|---|---|
| SO fetched from SAP (batch) | `audit_log` (event: `SO_BATCH_FETCHED`) | System on successful SAP response |
| Individual SO upserted | `audit_log` (event: `SO_UPSERTED`) | System per record |
| SO distributed to TA | `audit_log` (event: `SO_DISTRIBUTED`) | System, actor = CA |
| Distribution cancelled | `audit_log` (event: `SO_DISTRIBUTION_CANCELLED`) | System, actor = CA/Super Admin |
| SAP error on fetch | `system_errors` | System |

---

## 8. Test Checklist
- [ ] GET `API_SALES_ORDER_SRV/A_SalesOrder` with Basic auth returns HTTP 200 on live SAP system
- [ ] `$expand=to_Item` returns line items with correct material and quantity fields
- [ ] `$filter=OverallSDProcessStatus eq 'A'` correctly excludes completed SOs — verify filter value `A` on live system **[ASSUMED — confirm enum]**
- [ ] Upsert does NOT overwrite `portal_status` if already `DISTRIBUTED`
- [ ] Distribution with duplicate `sap_sales_order_id` returns HTTP 409
- [ ] `sla_deadline` is set to exactly `distributed_at + 4 hours` in UTC
- [ ] Stale cache served correctly when SAP is unreachable (simulate by blocking port 8000)
- [ ] Audit log entry created for `SO_DISTRIBUTED` with correct actor and metadata
- [ ] Pagination loop triggers when SAP returns exactly 1000 records (load test or mock)
- [ ] SAP HTTP 401 returns HTTP 503 to CA with correct error message (no raw SAP error exposed)
- [ ] `so_distributions` SLA reminder fires at T+3h (test with shortened SLA in test env)
- [ ] `outbound_deliveries` upsert completes without FK violation when SO record exists
