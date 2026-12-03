# SAP S/4HANA (S21 : Client 200) — 15 E2E Test Scenarios & Master Data Manual

**Target Audience:** SAP S/4HANA Functional Consultants, Data Engineers, Full-Stack Developers  
**SAP Environment:** System `S21` | Client `200` | Sales Org `RBP1` | Distr. Channel `RB` | Division `RB`  
**Integration Hub:** PODZO Logistics Telematics & Proof of Delivery Portal  

---

## 1. SAP S/4HANA Table Mapping Matrix

All transactional data generated in `S21` must map to these standard transparent tables:

| SAP Domain | Transparent Table | Technical Key Fields | Business Attribute in PODZO |
| :--- | :--- | :--- | :--- |
| **Sales Order Header** | `VBAK` | `VBELN`, `AUART`, `VKORG`, `VTWEG`, `SPART`, `BSTNK`, `NETWR`, `WAERK` | Sales Order No, Customer PO Ref, Order Value |
| **Sales Order Item** | `VBAP` | `VBELN`, `POSNR`, `MATNR`, `KWMENG`, `VRKME`, `NETWR` | Order Item, Material Code, Ordered Qty, Unit |
| **Partner Functions** | `VBPA` | `VBELN`, `POSNR`, `PARVW`, `KUNNR`, `LIFNR` | Sold-To (`SP`), Ship-To (`SH`), Transporter (`SP`) |
| **Outbound Delivery Header** | `LIKP` | `VBELN`, `LFART`, `KUNNR`, `WADAT_IST`, `LFDAT`, `ROUTE` | Outbound Delivery No, PGI Date, Route |
| **Outbound Delivery Item** | `LIPS` | `VBELN`, `POSNR`, `MATNR`, `LFIMG`, `MEINS`, `LGORT`, `WERKS` | Delivery Item, Dispatched Qty, Plant (`RBP1`) |
| **Customer Master** | `KNA1` | `KUNNR`, `NAME1`, `STRAS`, `ORT01`, `PSTLZ`, `LAND1` | Customer Name, Delivery Destination, City |
| **Vendor / Transporter** | `LFA1` | `LIFNR`, `NAME1`, `STCD1` (GSTIN), `ORT01` | Transporter Name, GSTIN, Fleet Depot |
| **Material Master** | `MARA` | `MATNR`, `MTART`, `MEINS`, `BRGEW`, `GEWEI` | Material SKU, Product Weight, Base UOM |
| **Customer Invoice Header** | `VBRK` | `VBELN`, `FKART`, `VKORG`, `KUNAG`, `NETWR` | SAP Billing Document, Customer Invoice No |
| **Change History Logs** | `CDHDR` / `CDPOS` | `OBJECTCLAS`, `OBJECTID`, `CHANGENR`, `USERNAME`, `UDATE` | Audit Trail of modifications in SAP |

---

## 2. Master Data Baseline for S21 (Client 200)

### A. Customers & Delivery Sites (`KNA1`)
| Customer ID (`KUNNR`) | Customer Name | Plant / Destination | GPS Coordinates | Address |
| :--- | :--- | :--- | :--- | :--- |
| **`131`** | Company KK Limited | Wakad Hub | `18.5987, 73.7684` | 05, Wakad, Pune, Maharashtra 411057 |
| **`132`** | Mahindra Logistics Yard | Chakan Plant 02 | `18.7612, 73.8542` | Plot B-12, MIDC Chakan, Pune 410501 |
| **`133`** | Bajaj Auto Component Depot | Waluj Industrial Site | `19.8344, 75.2411` | A-4, MIDC Waluj, Aurangabad 431136 |
| **`134`** | Tata Motors Spares Yard | Pimpri Facility | `18.6279, 73.8131` | Gate 04, Telco Road, Pimpri, Pune 411018 |

### B. Transporters / Carriers (`LFA1`)
| Transporter ID (`LIFNR`) | Transporter Name | GSTIN | Registered Depot | Contact |
| :--- | :--- | :--- | :--- | :--- |
| **`TR_SIPHO`** | Sipho Transport Services | `27AABCS1429B1Z8` | Hadapsar Logistics Park, Pune | +91 20 2687 4100 |
| **`TR_IKWEZI`** | Ikwezi Fleet Logistics | `27AABCI8821M1ZC` | Bhosari Industrial Estate, Pune | +91 20 2712 9901 |
| **`TR_CARGO`** | CargoLink Express Line | `27AABCC3312N1ZL` | Viman Nagar Cargo Terminal, Pune | +91 20 4141 5520 |
| **`TR_APEX`** | Apex Heavy Haulers Pvt Ltd | `27AABCA9001D1ZX` | Talegaon Heavy Yard, Pune | +91 20 2566 8811 |

### C. Fleet Vehicles & Axle Limits
| Truck Reg No (`REG_NO`) | Vehicle Type | Axle Config | Tare Weight | Gross Max Capacity | Net Payload Limit |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`MH-12-Q-4491`** | 16-Wheeler Multi-Axle | 3-Axle Rigid | 11,200 kg | 35,000 kg | **23,800 kg (23.8 T)** |
| **`MH-14-BT-8802`** | 22-Wheeler Tractor Trailer | Semi-Trailer | 14,500 kg | 49,000 kg | **34,500 kg (34.5 T)** |
| **`MH-12-RN-1104`** | 10-Wheeler Medium Rigid | 2-Axle Heavy | 8,400 kg | 25,000 kg | **16,600 kg (16.6 T)** |
| **`MH-20-DE-9931`** | 6-Wheeler Light Commercial | Single Axle | 4,200 kg | 11,000 kg | **6,800 kg (6.8 T)** |

### D. Drivers Master Data (WhatsApp Enabled)
| Driver ID | Full Name | License No | WhatsApp Mobile | Assigned Transporter | Safety Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`DR_001`** | Rajesh Kumar | `MH12-2018-0044910` | **`+91 98230 11223`** | Sipho Transport | Active & Clean |
| **`DR_002`** | Zweli Ndlovu | `MH14-2019-0088121` | **`+91 98230 11224`** | Ikwezi Logistics | Active & Clean |
| **`DR_003`** | Amit Patil | `MH12-2020-0011409` | **`+91 98230 11225`** | Sipho Transport | Active & Clean |
| **`DR_004`** | Sunil Shinde | `MH20-2017-0099311` | **`+91 98230 11226`** | CargoLink Express | Active & Clean |
| **`DR_005`** | Praveen Goud | `MH12-2016-0033100` | **`+91 98230 11227`** | Apex Heavy Haulers | Expired PrDP (Test) |
| **`DR_006`** | Vikram Rathod | `MH14-2021-0077211` | **`+91 98230 11228`** | Ikwezi Logistics | Active & Clean |

### E. Gate Supervisors & Weighbridge Stations
| Supervisor ID | Name | Assigned Duty Station | Plant Code | Scale Capacity |
| :--- | :--- | :--- | :--- | :--- |
| **`SR_GATE01`** | Jan Mokoena | Mine Siding Inbound Gate 01 | `RBP1` | 80,000 kg |
| **`SR_GATE02`** | Deepak Sharma | Plant Outbound Weighbridge 02 | `RBP1` | 60,000 kg |

---

## 3. The 15 End-to-End Enterprise Scenarios

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                             15 SCENARIO TAXONOMY                                 │
├──────────────────────────────────────────────────────────────────────────────────┤
│ Category 1: Happy Paths & Multi-SKU (Scenarios 1, 4, 13)                         │
│ Category 2: Weighbridge & Weight Tolerances (Scenarios 2, 9)                     │
│ Category 3: Cargo Condition & Damage Disputes (Scenarios 3, 11)                   │
│ Category 4: WhatsApp Telematics & Mobile POD Exceptions (Scenarios 6, 7, 10)     │
│ Category 5: Warehouse & Safety Gate Compliance (Scenarios 5, 8)                  │
│ Category 6: Commercial, Pricing & Routing Modifications (Scenarios 12, 14, 15)   │
└──────────────────────────────────────────────────────────────────────────────────┘
```

---

### Scenario 01: Standard Happy Path (Clean Direct Delivery)
- **Business Description:** Perfect execution. 1 truck, 1 driver, 100% quantity delivered, clear physical POD stamp, auto-reconciliation.
- **SAP Transaction Path:** `VA01` (Create SO) $\rightarrow$ `VL01N` (Outbound Delivery) $\rightarrow$ `VL02N` (PGI) $\rightarrow$ `VF01` (Billing).
- **SAP Master Data:**
  - Order Type: `OR` | Sales Org: `RBP1` | Customer: `131` (Company KK Ltd)
  - Material: `33` (Drilling Part) | Qty: `20 EA` | Unit Price: `99.99 INR`
- **Assigned Fleet:** Driver `Rajesh Kumar` (`DR_001`), Truck `MH-12-Q-4491`.
- **Weighbridge:** Tare: 11,200 kg | Gross: 13,200 kg | Net Payload: 2,000 kg.
- **POD Status:** 100% match, Customer rubber stamp verified, zero variance.
- **SAP Financial Impact:** Automated LIV Invoice parked and posted cleanly in `VBRK`/`RSEG`.

---

### Scenario 02: Weighbridge Weight Tolerance Exceeded (>0.5% Threshold)
- **Business Description:** Bulk cargo loss in transit. Destination weighbridge logs net weight lower than origin dispatch scale by 850 kg (>1.5% loss).
- **SAP Master Data:**
  - Order Type: `OR` | Material: `1702` (Bulk Thermal Coal) | Target Qty: `34.0 Tons`
  - Origin Mine Gross: 48,500 kg | Origin Tare: 14,500 kg | Origin Net: **34,000 kg**
  - Destination Customer Gross: 47,650 kg | Customer Tare: 14,500 kg | Destination Net: **33,150 kg** (Variance: -850 kg / -2.5%)
- **Exception Rule:** Exceeds contractual 0.5% transit loss threshold.
- **PODZO Behavior:** Flagged as `WEIGHT_MISMATCH`. Shifted to Company Admin Review Queue in [src/views/AdminApprovals.tsx](file:///C:/Users/Varad/Documents/GitHub/POD/src/views/AdminApprovals.tsx) for debit note generation.

---

### Scenario 03: Damaged Goods & Partial Customer Rejection
- **Business Description:** Physical cargo damage during transit. Customer accepts 85 units, rejects 15 units.
- **SAP Master Data:**
  - Order Type: `OR` | Material: `99` (Asset Office Chairs) | Dispatched Qty: `100 EA`
  - Delivery Document: Created with 100 EA in `LIPS-LFIMG`.
- **POD Paper Markings:** Customer signs receipt with remark: *"85 units accepted in good order; 15 units crushed/damaged on pallet 03"*.
- **PODZO AI OCR:** Detects handwritten delta: `Accepted: 85, Rejected: 15`.
- **SAP Impact:** Credit memo request (`CR`) created for 15 rejected items; invoice posted for only 85 units.

---

### Scenario 04: Multi-Truck Split Fleet Allocation (High-Volume Order)
- **Business Description:** Order exceeds the capacity of a single commercial vehicle. Distributed across 2 distinct trucks.
- **SAP Master Data:**
  - Order Type: `OR` | Material: `33` | Total Qty: `50 EA` (approx 50 Tons).
- **Fleet Allocation in Transporter Portal:**
  - Allocation 1: Driver `Rajesh Kumar` (`MH-12-Q-4491`) $\rightarrow$ Qty: `25 EA`
  - Allocation 2: Driver `Zweli Ndlovu` (`MH-14-BT-8802`) $\rightarrow$ Qty: `25 EA`
- **SAP Tracking:** Two delivery notes generated in `LIKP` linked to the same Sales Order header `VBAK-VBELN`.

---

### Scenario 05: Gate Safety Inspection Failure (Driver Rejection)
- **Business Description:** Driver arrives at RBP1 Plant siding, but professional dangerous goods permit (PrDP) is expired.
- **SAP Master Data:** Sales Order `#2473` | Driver: `Praveen Goud` (`DR_005`).
- **Supervisor Action:** On [src/views/SupervisorDashboard.tsx](file:///C:/Users/Varad/Documents/GitHub/POD/src/views/SupervisorDashboard.tsx), Gate Supervisor unchecks *"PrDP Permit Valid"*.
- **PODZO Outcome:** Gate Entry blocked; status shifted to `GATE_SAFETY_REJECTED`. Transporter notified via WhatsApp to re-assign a compliant driver.

---

### Scenario 06: WhatsApp Low-Resolution / Blurry POD Image
- **Business Description:** Driver snaps POD in low light with motion blur. Document text is illegible.
- **WhatsApp Inbound:** Image uploaded with <50% OCR confidence score.
- **AI Vision Engine:** Claude 3.5 / Tesseract flags `IMAGE_BLURRY` and `UNREADABLE_HEADER`.
- **Automated Feedback:** WhatsApp bot auto-replies to driver: *"⚠️ Image is unreadable. Please turn on flash and take a clear, well-lit photo of the delivery document."*

---

### Scenario 07: Missing Official Customer Rubber Stamp
- **Business Description:** Delivery receipt is physically signed by customer receiving clerk, but official corporate rubber seal is omitted.
- **AI Verification:** OCR engine detects handwritten signature but fails `STAMP_PRESENCE_CHECK` (Bounding box probability: 0%).
- **PODZO Action:** Flagged as `STAMP_MISSING`. Route held in Review Queue for Supervisor verification before SAP LIV clearance.

---

### Scenario 08: Material Code Mismatch at Warehouse Staging Area
- **Business Description:** Sales order specifies Material `33`, but forklift operator loads Material `41` (Lithium Battery Packs).
- **Staging Inspection:** Inspector uses Staging Barcode Scan desk.
- **Exception:** Expected `MATNR: 33`, Scanned `MATNR: 41`.
- **System Action:** Loading bay gate locked with `STAGING_EXCEPTION`. Warehouse supervisor instructed to de-stage pallet before dispatch.

---

### Scenario 09: Vehicle Overloaded Beyond Registered Axle Capacity
- **Business Description:** Shipper loads 28 Tons onto a 6-wheeler truck rated for only 16.6 Tons.
- **Weighbridge Scale:** Gross Weight logs at 36,400 kg against a maximum permissible gross of 25,000 kg.
- **Safety Gate:** Scale triggers `OVERLOAD_VIOLATION`. Truck barred from highway exit until excess weight is offloaded.

---

### Scenario 10: Geofence Breach / Unauthorized Route Deviation
- **Business Description:** Driver drops WhatsApp location pin 18 km away from Wakad, Pune delivery destination.
- **Geofence Engine:** Calculates distance from customer coordinate `(18.5987, 73.7684)`.
- **Status:** Delivery confirmation locked until vehicle enters the authorized 500-meter delivery geofence circle.

---

### Scenario 11: Customer Refusal / Return to Origin Plant (RTO)
- **Business Description:** Consignee refuses acceptance due to warehouse flooding / strike.
- **SAP Impact:** Outbound delivery cancelled; Return Order (`RE`) created in `VBAK` with return shipment leg back to Plant `RBP1`.

---

### Scenario 12: Express Breakdown Spares (High-Priority SLA)
- **Business Description:** Emergency spare part delivery for broken assembly line.
- **SLA:** 4-hour countdown timer in TopBar. Live GPS telemetry updates every 15 minutes.

---

### Scenario 13: Consolidated Multi-SKU Mixed Cargo
- **Business Description:** Single consignment containing 3 distinct line items:
  - Item 10: Material `33` (Brake Pads) - 10 EA
  - Item 20: Material `1702` (Bulk Supply) - 5 Tons
  - Item 30: Material `1728` (Product 09) - 8 EA
- **SAP Verification:** Single Outbound Delivery with 3 line items in `LIPS`.

---

### Scenario 14: Freight Rate / Price Discrepancy
- **Business Description:** Transporter submits freight invoice for 14,500 INR, but SAP freight condition (`KF00`) contracted rate is 12,000 INR.
- **PODZO Action:** Invoice held in `PRICE_VARIANCE_REVIEW` pending commercial manager override.

---

### Scenario 15: Customer In-Transit Destination Diversion
- **Business Description:** While truck is on highway, customer requests delivery re-routing from Wakad to Chakan Plant (`132`).
- **SAP Action:** Ship-to partner (`WE`) updated in `VBPA` and delivery route re-calculated.
