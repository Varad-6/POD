import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

wb = openpyxl.Workbook()
ws = wb.active
ws.title = "SAP_S21_15_Scenarios_Master"
ws.views.sheetView[0].showGridLines = True

# ── Color Palette (Corporate SAP Navy & Modern Fluent) ────────────────────────
navy_header = PatternFill(start_color="1F4E79", end_color="1F4E79", fill_type="solid")
sub_header = PatternFill(start_color="D9E1F2", end_color="D9E1F2", fill_type="solid")
section_header = PatternFill(start_color="2F5597", end_color="2F5597", fill_type="solid")
zebra_light = PatternFill(start_color="F9FAFB", end_color="F9FAFB", fill_type="solid")

cat_happy = PatternFill(start_color="C6EFCE", end_color="C6EFCE", fill_type="solid")
cat_warn = PatternFill(start_color="FFF2CC", end_color="FFF2CC", fill_type="solid")
cat_alert = PatternFill(start_color="FCE4D6", end_color="FCE4D6", fill_type="solid")
cat_info = PatternFill(start_color="DDEBF7", end_color="DDEBF7", fill_type="solid")

font_title = Font(name="Segoe UI", size=14, bold=True, color="FFFFFF")
font_sub = Font(name="Segoe UI", size=9.5, color="D9E1F2")
font_sec_head = Font(name="Segoe UI", size=10, bold=True, color="FFFFFF")
font_tbl_head = Font(name="Segoe UI", size=9, bold=True, color="FFFFFF")
font_body = Font(name="Segoe UI", size=8.5)
font_bold = Font(name="Segoe UI", size=8.5, bold=True)
font_mono = Font(name="Consolas", size=8.5)

thin_border = Border(
    left=Side(style="thin", color="D1D5DB"),
    right=Side(style="thin", color="D1D5DB"),
    top=Side(style="thin", color="D1D5DB"),
    bottom=Side(style="thin", color="D1D5DB")
)

# ── Header Banner ─────────────────────────────────────────────────────────────
ws.append(["SAP S/4HANA (S21 : Client 200) — 15 End-to-End Logistics Scenarios & Master Data Manual"])
ws.append(["Enterprise Scope: Sales Order to Cash (O2C), Outbound Delivery, Weighbridge Scales, WhatsApp Mobile POD, AI OCR & SAP LIV Clearing"])
ws.append(["System: S21 | Client: 200 | Sales Org: RBP1 | Distr. Channel: RB | Division: RB | Integration: PODZO Telematics Engine"])
ws.append([])

ws.merge_cells("A1:N1")
ws.merge_cells("A2:N2")
ws.merge_cells("A3:N3")

for r in [1, 2, 3]:
    c = ws.cell(row=r, column=1)
    c.fill = navy_header
    c.alignment = Alignment(horizontal="center", vertical="center")
    c.font = font_title if r == 1 else font_sub

# ── Section 1: Master Data Reference Tables ───────────────────────────────────
ws.append(["SECTION A: SAP S21 MASTER DATA DICTIONARIES (Pre-requisites for Transactional Posting)"])
ws.merge_cells(f"A5:N5")
ws.cell(row=5, column=1).fill = section_header
ws.cell(row=5, column=1).font = font_sec_head
ws.cell(row=5, column=1).alignment = Alignment(horizontal="left", vertical="center", indent=1)

ws.append([])

# Sub-table A1: Customers (KNA1)
cust_headers = ["Customer Code (KUNNR)", "Customer Name", "Delivery Plant / Destination", "GPS Coordinates", "Shipping Address", "Incoterms", "Payment Terms"]
ws.append(cust_headers)
c_hdr_row = 7
for idx, h in enumerate(cust_headers, 1):
    c = ws.cell(row=c_hdr_row, column=idx)
    c.fill = PatternFill(start_color="366092", end_color="366092", fill_type="solid")
    c.font = font_tbl_head
    c.alignment = Alignment(horizontal="center", vertical="center")

customers_data = [
    ["131", "Company KK Limited", "Wakad Siding Hub", "18.5987, 73.7684", "05, Wakad, Pune, Maharashtra 411057", "CIF Pune", "0001 (Immediate)"],
    ["132", "Mahindra Logistics Yard", "Chakan Plant 02", "18.7612, 73.8542", "Plot B-12, MIDC Chakan, Pune 410501", "FOB Plant", "0002 (30 Days)"],
    ["133", "Bajaj Auto Component Depot", "Waluj Industrial Site", "19.8344, 75.2411", "A-4, MIDC Waluj, Aurangabad 431136", "EXW Depot", "0001 (Immediate)"],
    ["134", "Tata Motors Spares Yard", "Pimpri Facility", "18.6279, 73.8131", "Gate 04, Telco Road, Pimpri, Pune 411018", "CIF Pimpri", "0003 (45 Days)"]
]
for row in customers_data:
    ws.append(row)
    for c_idx in range(1, len(row) + 1):
        cell = ws.cell(row=ws.max_row, column=c_idx)
        cell.font = font_body
        cell.border = thin_border
        if c_idx in [1, 4]: cell.font = font_mono

ws.append([])

# Sub-table A2: Drivers, Transporters & Fleet Vehicles
fleet_headers = ["Driver ID", "Driver Full Name", "WhatsApp Mobile (+91)", "Driver License No", "Carrier / Transporter", "Vehicle Reg No", "Axle & Rated Payload", "Safety / PrDP Status"]
ws.append(fleet_headers)
f_hdr_row = ws.max_row
for idx, h in enumerate(fleet_headers, 1):
    c = ws.cell(row=f_hdr_row, column=idx)
    c.fill = PatternFill(start_color="366092", end_color="366092", fill_type="solid")
    c.font = font_tbl_head
    c.alignment = Alignment(horizontal="center", vertical="center")

fleet_data = [
    ["DR_001", "Rajesh Kumar", "+91 98230 11223", "MH12-2018-0044910", "Sipho Transport (TR_SIPHO)", "MH-12-Q-4491", "3-Axle Rigid (23.8 T Net)", "Active & Compliant"],
    ["DR_002", "Zweli Ndlovu", "+91 98230 11224", "MH14-2019-0088121", "Ikwezi Logistics (TR_IKWEZI)", "MH-14-BT-8802", "Semi-Trailer (34.5 T Net)", "Active & Compliant"],
    ["DR_003", "Amit Patil", "+91 98230 11225", "MH12-2020-0011409", "Sipho Transport (TR_SIPHO)", "MH-12-RN-1104", "2-Axle Heavy (16.6 T Net)", "Active & Compliant"],
    ["DR_004", "Sunil Shinde", "+91 98230 11226", "MH20-2017-0099311", "CargoLink Express (TR_CARGO)", "MH-20-DE-9931", "Single Axle (6.8 T Net)", "Active & Compliant"],
    ["DR_005", "Praveen Goud", "+91 98230 11227", "MH12-2016-0033100", "Apex Heavy Haulers (TR_APEX)", "MH-12-Q-4491", "3-Axle Rigid (23.8 T Net)", "FAILED: PrDP Expired (Test)"],
    ["DR_006", "Vikram Rathod", "+91 98230 11228", "MH14-2021-0077211", "Ikwezi Logistics (TR_IKWEZI)", "MH-14-BT-8802", "Semi-Trailer (34.5 T Net)", "Active & Compliant"]
]
for row in fleet_data:
    ws.append(row)
    for c_idx in range(1, len(row) + 1):
        cell = ws.cell(row=ws.max_row, column=c_idx)
        cell.font = font_body
        cell.border = thin_border
        if c_idx in [1, 3, 4, 6]: cell.font = font_mono
        if "FAILED" in str(row[c_idx-1]):
            cell.font = Font(name="Segoe UI", size=8.5, bold=True, color="C00000")

ws.append([])

# ── Section 2: The 15 E2E Scenario Matrix ─────────────────────────────────────
sec2_row = ws.max_row + 1
ws.append(["SECTION B: THE 15 END-TO-END SCENARIO POSTING MATRICES (Post Sequentially in SAP S21)"])
ws.merge_cells(f"A{sec2_row}:N{sec2_row}")
ws.cell(row=sec2_row, column=1).fill = section_header
ws.cell(row=sec2_row, column=1).font = font_sec_head
ws.cell(row=sec2_row, column=1).alignment = Alignment(horizontal="left", vertical="center", indent=1)

ws.append([])

headers15 = [
    "Scenario ID", "Scenario Name / Focus", "Category", "SAP Flow (T-Codes)",
    "Customer (KNA1)", "Material (MARA)", "Order Qty & Unit", "Assigned Fleet (Driver / Truck)",
    "Weighbridge (Tare / Gross)", "POD Type & Ingestion", "Exception Trigger Code",
    "PODZO Portal Behavior", "Target SAP Tables", "S21 Target SO #"
]
ws.append(headers15)
h15_row = ws.max_row
for idx, h in enumerate(headers15, 1):
    c = ws.cell(row=h15_row, column=idx)
    c.fill = PatternFill(start_color="1F4E79", end_color="1F4E79", fill_type="solid")
    c.font = font_tbl_head
    c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)

scenarios_15 = [
    ["SCN-01", "Standard Clean Direct Delivery", "Happy Path", "VA01 > VL01N > VL02N > VF01", "131 (KK Ltd)", "33 (Brake Pad / Spare)", "20.0 EA", "Rajesh Kumar / MH-12-Q-4491", "Tare: 11.2T | Gross: 13.2T (Net 2.0T)", "Clean Stamped POD (100% Match)", "NONE (Clean)", "Auto-approved; LIV invoice posted", "VBAK, VBAP, LIKP, LIPS, VBRK", "2473"],
    ["SCN-02", "Transit Weight Variance Exceeded", "Weighbridge", "VA01 > VL01N > VL02N", "131 (KK Ltd)", "1702 (Thermal Coal)", "34.0 Tons", "Zweli Ndlovu / MH-14-BT-8802", "Origin Net: 34.0T | Dest Net: 33.15T", "Physical POD noting 850kg short", "WEIGHT_MISMATCH (>0.5% Loss)", "Held in Admin Review; Debit Note", "VBAK, VBAP, LIKP, LIPS, CDHDR", "2474"],
    ["SCN-03", "Damaged Goods & Partial Acceptance", "Damage/Dispute", "VA01 > VL01N > VL02N", "132 (Mahindra)", "99 (Office Chair Asset)", "100.0 EA", "Amit Patil / MH-12-RN-1104", "Tare: 8.4T | Gross: 10.4T (Net 2.0T)", "Handwritten note: 85 OK, 15 Crushed", "DAMAGED_CARGO (15 Rejected)", "Credit Memo Request (CR) triggered", "VBAK, VBAP, LIPS, VBRK", "2475"],
    ["SCN-04", "Multi-Truck Fleet Split Allocation", "Multi-Fleet", "VA01 > VL01N (x2) > VL02N", "131 (KK Ltd)", "33 (Brake Pad / Spare)", "50.0 EA", "Rajesh (25T) + Zweli (25T)", "Truck 1: 25.0T | Truck 2: 25.0T", "Dual PODs merged for single SO", "MULTI_FLEET_SPLIT", "Tracks 2 simultaneous live trips", "VBAK, LIKP (2 records), LIPS", "2476"],
    ["SCN-05", "Driver Gate Safety Check Rejection", "Gate Compliance", "VA01 (Held at Gate)", "133 (Bajaj Auto)", "41 (Lithium Battery)", "10.0 Tons", "Praveen Goud / MH-12-Q-4491", "Scale denied (Blocked at Inbound Gate)", "No POD (Entry Prohibited)", "SAFETY_REJECT (PrDP Expired)", "Gate locked; Transporter re-assigns", "VBAK, VBPA", "2477"],
    ["SCN-06", "WhatsApp Low-Res / Blurry Photo", "WhatsApp Telematics", "VA01 > VL01N", "131 (KK Ltd)", "33 (Brake Pad / Spare)", "15.0 EA", "Sunil Shinde / MH-20-DE-9931", "Tare: 4.2T | Gross: 5.7T (Net 1.5T)", "Uploaded photo with motion blur (<40% OCR)", "IMAGE_BLURRY (Unreadable)", "Bot auto-replies requesting re-take", "VBAK, LIKP, whatsapp_audit_logs", "2478"],
    ["SCN-07", "Missing Customer Rubber Seal", "Document Audit", "VA01 > VL01N > VL02N", "134 (Tata Motors)", "1728 (Pharma Product 09)", "8.0 EA", "Vikram Rathod / MH-14-BT-8802", "Tare: 14.5T | Gross: 15.3T (Net 0.8T)", "Signed by receiver but no rubber stamp", "STAMP_MISSING (No Seal)", "Flagged in Admin Desk for manual check", "VBAK, LIKP, LIPS", "2479"],
    ["SCN-08", "Staging Bay Product SKU Mismatch", "Warehouse Error", "VA01 (Staging Held)", "132 (Mahindra)", "Ordered 33 vs Staged 41", "12.0 EA", "Amit Patil / MH-12-RN-1104", "Weighed at staging scale", "Staging barcode mismatch", "STAGING_MISMATCH (Wrong SKU)", "Loading bay locked; de-staging order", "VBAK, VBAP", "2480"],
    ["SCN-09", "Overloaded Truck (Axle Violation)", "Weighbridge", "VA01 (Scale Blocked)", "133 (Bajaj Auto)", "1702 (Bulk Ore)", "28.0 Tons", "Sunil Shinde / MH-20-DE-9931", "Gross: 36.4T vs Permitted: 25.0T", "Exit gate scale alarm", "OVERLOAD_AXLE (>Max Gross)", "Truck barred from highway exit", "VBAK, LIKP", "2481"],
    ["SCN-10", "Geofence Breach / Off-Route Pin", "Geofencing", "VA01 > VL01N", "131 (KK Ltd)", "33 (Brake Pad / Spare)", "5.0 EA", "Rajesh Kumar / MH-12-Q-4491", "Tare: 11.2T | Gross: 11.7T", "Location dropped 18 km away from Wakad", "GEOFENCE_BREACH (>500m)", "Unloading clearance locked in portal", "VBAK, LIKP, driver_whatsapp_sessions", "2482"],
    ["SCN-11", "Customer Site Refusal & Plant RTO", "Cancellation", "VA01 > VL01N > Return RE", "134 (Tata Motors)", "1727 (Pharma Product 10)", "25.0 EA", "Zweli Ndlovu / MH-14-BT-8802", "Returned with intact cargo seals", "Customer Rejection Slip attached", "CUSTOMER_REFUSED (Strike)", "Return Order (RE) generated in SAP", "VBAK (RE), LIKP, LIPS", "2483"],
    ["SCN-12", "Express Spares Emergency SLA (4-Hr)", "Priority SLA", "VA01 > VL01N > VL02N > VF01", "132 (Mahindra)", "33 (Assembly Line Breakdown)", "2.0 EA", "Sunil Shinde / MH-20-DE-9931", "Light fast transit: 4.2T / 4.4T", "Express POD uploaded in 2h 15m", "EXPRESS_PRIORITY (SLA Met)", "TopBar countdown SLA cleared", "VBAK, LIKP, VBRK", "2484"],
    ["SCN-13", "Consolidated Multi-SKU Mixed Cargo", "Multi-SKU", "VA01 (3 Items) > VL01N", "131 (KK Ltd)", "Multi: 33 (10 EA), 1702 (5T), 1728 (8 EA)", "23.0 Items", "Rajesh Kumar / MH-12-Q-4491", "Tare: 11.2T | Gross: 17.5T (Net 6.3T)", "Consolidated multi-line POD note", "MULTI_ITEM_CONSOLIDATION", "All 3 lines reconciled in single view", "VBAK, VBAP (3 rows), LIPS (3 rows)", "2485"],
    ["SCN-14", "Commercial Freight Rate Variance", "Finance Review", "VA01 > VL01N > VF01", "133 (Bajaj Auto)", "99 (Asset Furniture)", "40.0 EA", "Amit Patil / MH-12-RN-1104", "Tare: 8.4T | Gross: 9.2T", "POD verified clean", "FREIGHT_VARIANCE (14.5k vs 12k)", "MIRO parking blocked for finance review", "VBAK, VBRK, RSEG, RBKP", "2486"],
    ["SCN-15", "Customer In-Transit Route Diversion", "Route Change", "VA01 > VBPA Update > VL02N", "131 (Diverted to 132)", "33 (Brake Pad / Spare)", "18.0 EA", "Zweli Ndlovu / MH-14-BT-8802", "Weighed at Chakan instead of Wakad", "Re-routed POD stamped at Chakan", "ROUTE_DIVERTED (Ship-To Changed)", "Route updated in real-time in SAP", "VBAK, VBPA (Ship-To), LIKP", "2487"]
]

for r_idx, row in enumerate(scenarios_15):
    ws.append(row)
    curr_row = ws.max_row
    fill_to_use = zebra_light if r_idx % 2 == 1 else PatternFill(fill_type=None)

    for c_idx in range(1, 15):
        cell = ws.cell(row=curr_row, column=c_idx)
        cell.font = font_body
        cell.border = thin_border
        if fill_to_use.fill_type: cell.fill = fill_to_use

        if c_idx in [1, 7, 14]:
            cell.font = font_mono
            cell.alignment = Alignment(horizontal="center", vertical="center")
        elif c_idx == 3:
            cell.alignment = Alignment(horizontal="center", vertical="center")
            cat = str(cell.value)
            if "Happy" in cat or "Priority" in cat: cell.fill = cat_happy
            elif "Weighbridge" in cat or "Multi" in cat: cell.fill = cat_info
            elif "Damage" in cat or "Compliance" in cat or "Cancellation" in cat: cell.fill = cat_alert
            else: cell.fill = cat_warn
        else:
            cell.alignment = Alignment(vertical="center", wrap_text=True)

# Set Column Widths for readability
col_widths = [12, 30, 18, 26, 18, 26, 16, 28, 28, 30, 26, 32, 28, 14]
for i, w in enumerate(col_widths, 1):
    ws.column_dimensions[get_column_letter(i)].width = w

# Freeze top panes
ws.freeze_panes = "A6"

fpath1 = "docs/SAP_S21_15_Scenarios_Master_Setup.xlsx"
fpath2 = r"C:\Users\Varad\Downloads\SAP_S21_15_Scenarios_Master_Setup.xlsx"

wb.save(fpath1)
print(f"Saved: {fpath1}")
try:
    wb.save(fpath2)
    print(f"Saved: {fpath2}")
except Exception as e:
    print(f"Notice writing to Downloads: {e}")
