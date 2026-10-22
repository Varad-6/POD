#!/usr/bin/env python3
"""
Generate Matched POD Document (PDF and PNG) for First Sales Order (SO #2318 / Delivery #80001469)
Customer: Company KK limited (SAP-131)
Payload: 1 Box = 1 Ton Brake Pad (Material 33)
Status: 100% Fully Matched, Verified Official Receiver Stamp, 99% OCR Accuracy
"""

import os
from PIL import Image, ImageDraw, ImageFont

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
TEST_INVOICES_DIR = os.path.join(ROOT_DIR, 'test-invoices')
PUBLIC_INVOICES_DIR = os.path.join(ROOT_DIR, 'public', 'uploads', 'invoices')
UPLOADS_INVOICES_DIR = os.path.join(ROOT_DIR, 'uploads', 'invoices')

for d in [TEST_INVOICES_DIR, PUBLIC_INVOICES_DIR, UPLOADS_INVOICES_DIR]:
    os.makedirs(d, exist_ok=True)

def get_fonts():
    try:
        font_title = ImageFont.truetype("arialbd.ttf", 36)
        font_h1 = ImageFont.truetype("arialbd.ttf", 26)
        font_h2 = ImageFont.truetype("arialbd.ttf", 20)
        font_body = ImageFont.truetype("arial.ttf", 18)
        font_body_bold = ImageFont.truetype("arialbd.ttf", 18)
        font_small = ImageFont.truetype("arial.ttf", 15)
        font_stamp = ImageFont.truetype("arialbd.ttf", 22)
        font_stamp_sub = ImageFont.truetype("arialbd.ttf", 15)
    except Exception:
        font_title = font_h1 = font_h2 = font_body = font_body_bold = font_small = font_stamp = font_stamp_sub = ImageFont.load_default()
    return {
        "title": font_title,
        "h1": font_h1,
        "h2": font_h2,
        "body": font_body,
        "body_bold": font_body_bold,
        "small": font_small,
        "stamp": font_stamp,
        "stamp_sub": font_stamp_sub
    }

def draw_official_stamp(draw, x, y, width=580, height=150, date_str="14-Oct-2026"):
    color = (16, 140, 60) # Deep Emerald Green
    fill_bg = (240, 253, 244) # Pale Green
    title_text = "OFFLOAD RECEIVED & WEIGHED"
    sub_text = "CUSTOMER YARD GATE 01 • STAMPED & VERIFIED"
    meta_text = f"DATE: {date_str} | WEIGHBRIDGE: OK (1.00 TON / 1,000 KG)"
    auth_text = "AUTHORIZED RECEIVER SIGNATURE & DIGITAL SEAL"

    draw.rounded_rectangle([x, y, x + width, y + height], radius=12, outline=color, width=3, fill=fill_bg)
    draw.rounded_rectangle([x + 6, y + 6, x + width - 6, y + height - 6], radius=8, outline=color, width=1)

    fonts = get_fonts()
    draw.text((x + 24, y + 16), title_text, fill=color, font=fonts["stamp"])
    draw.text((x + 24, y + 48), sub_text, fill=color, font=fonts["stamp_sub"])
    draw.text((x + 24, y + 74), meta_text, fill=(30, 41, 59), font=fonts["small"])
    draw.text((x + 24, y + 102), f"SEAL NO: YD-REC-20261014-01 | {auth_text}", fill=color, font=fonts["small"])

def generate_so_2318_pod():
    fonts = get_fonts()
    # High Resolution A4 Canvas @ 150 DPI (1240 x 1754)
    img = Image.new("RGB", (1240, 1754), color=(255, 255, 255))
    draw = ImageDraw.Draw(img)

    # 1. Header Banner
    draw.rectangle([50, 40, 1190, 160], fill=(8, 84, 160)) # Enterprise SAP Fiori Navy Blue
    draw.text((80, 60), "SIPHO TRANSPORT SERVICES", fill=(255, 255, 255), font=fonts["title"])
    draw.text((80, 112), "Certified Fleet Carrier • GSTIN/VAT: 27AABCS0001A1Z1 • Wakad Siding Gate 01", fill=(210, 230, 255), font=fonts["small"])

    # Document Title Box (Right)
    draw.text((800, 60), "TAX INVOICE & POD", fill=(255, 255, 255), font=fonts["h1"])
    draw.text((800, 102), "PROOF OF DELIVERY (ORIGINAL)", fill=(210, 230, 255), font=fonts["small"])
    draw.text((800, 126), "Invoice Ref: INV-2026-0005", fill=(255, 255, 255), font=fonts["body_bold"])

    # 2. Metadata Columns (BILLED TO vs SHIPMENT DETAILS)
    # Left Box: Billed To Customer
    draw.rounded_rectangle([50, 185, 600, 370], radius=8, outline=(226, 232, 240), fill=(248, 250, 252), width=2)
    draw.text((70, 200), "BILLED TO & DESTINATION YARD:", fill=(8, 84, 160), font=fonts["body_bold"])
    draw.text((70, 235), "Company KK limited", fill=(15, 23, 42), font=fonts["h2"])
    draw.text((70, 270), "Customer Code: SAP-131", fill=(71, 85, 105), font=fonts["small"])
    draw.text((70, 298), "Yard Location: 05, Wakad, Pune, Maharashtra 411057", fill=(71, 85, 105), font=fonts["small"])
    draw.text((70, 326), "Payment Term: Closed-Loop SAP MIRO Freight Settlement", fill=(100, 116, 139), font=fonts["small"])

    # Right Box: S/4HANA Order & Transit Details
    draw.rounded_rectangle([640, 185, 1190, 370], radius=8, outline=(226, 232, 240), fill=(248, 250, 252), width=2)
    draw.text((660, 200), "SAP S/4HANA LOGISTICS DISPATCH:", fill=(8, 84, 160), font=fonts["body_bold"])
    draw.text((660, 235), "Sales Order (VA03): #2318", fill=(15, 23, 42), font=fonts["h2"])
    draw.text((660, 270), "Outbound Delivery (VL03N): #80001469", fill=(71, 85, 105), font=fonts["small"])
    draw.text((660, 298), "Assigned Driver: Rajesh Kumar | Truck: KV44RCGP (MH12AB1234)", fill=(71, 85, 105), font=fonts["small"])
    draw.text((660, 326), "Invoice Date: 14-Oct-2026 | Currency: ZAR / INR", fill=(100, 116, 139), font=fonts["small"])

    # 3. Payload Standard Rule Banner
    draw.rectangle([50, 395, 1190, 440], fill=(238, 242, 255))
    draw.text((70, 408), "STANDARD LOGISTICS PAYLOAD RULE: 1 BOX = 1 TON (1,000 KG) • WEIGHBRIDGE CALIBRATED", fill=(67, 56, 202), font=fonts["body_bold"])

    # 4. Table Header
    tbl_top = 460
    draw.rectangle([50, tbl_top, 1190, tbl_top + 45], fill=(241, 245, 249))
    draw.rectangle([50, tbl_top, 1190, tbl_top + 45], outline=(203, 213, 225), width=1)

    draw.text((70, tbl_top + 12), "Item #", fill=(51, 65, 85), font=fonts["body_bold"])
    draw.text((160, tbl_top + 12), "Material Code", fill=(51, 65, 85), font=fonts["body_bold"])
    draw.text((340, tbl_top + 12), "Cargo Description", fill=(51, 65, 85), font=fonts["body_bold"])
    draw.text((640, tbl_top + 12), "Qty (Boxes / Tons)", fill=(51, 65, 85), font=fonts["body_bold"])
    draw.text((860, tbl_top + 12), "Rate (ZAR)", fill=(51, 65, 85), font=fonts["body_bold"])
    draw.text((1030, tbl_top + 12), "Total (ZAR)", fill=(51, 65, 85), font=fonts["body_bold"])

    # Line Item 10: Brake Pad (SO 2318)
    curr_y = tbl_top + 45
    draw.rectangle([50, curr_y, 1190, curr_y + 45], fill=(255, 255, 255), outline=(226, 232, 240), width=1)
    draw.text((70, curr_y + 12), "10", fill=(15, 23, 42), font=fonts["body"])
    draw.text((160, curr_y + 12), "33", fill=(15, 23, 42), font=fonts["body"])
    draw.text((340, curr_y + 12), "Brake Pad (SL01 / Plant 1001)", fill=(15, 23, 42), font=fonts["body_bold"])
    draw.text((640, curr_y + 12), "1.00 Boxes (1.00 TO)", fill=(15, 23, 42), font=fonts["body"])
    draw.text((860, curr_y + 12), "R 151.50", fill=(71, 85, 105), font=fonts["body"])
    draw.text((1030, curr_y + 12), "R 151.50", fill=(15, 23, 42), font=fonts["body_bold"])

    # 5. Financial Summary Box
    summary_y = curr_y + 55
    subtotal = 151.50
    tax_amt = 22.73
    grand_total = 174.23

    draw.rounded_rectangle([720, summary_y, 1190, summary_y + 180], radius=8, outline=(203, 213, 225), fill=(248, 250, 252), width=2)
    draw.text((750, summary_y + 20), "Subtotal Amount:", fill=(71, 85, 105), font=fonts["body"])
    draw.text((1000, summary_y + 20), f"R {subtotal:,.2f}", fill=(15, 23, 42), font=fonts["body_bold"])

    draw.text((750, summary_y + 60), "VAT Standard (15%):", fill=(71, 85, 105), font=fonts["body"])
    draw.text((1000, summary_y + 60), f"R {tax_amt:,.2f}", fill=(15, 23, 42), font=fonts["body_bold"])

    draw.line([740, summary_y + 105, 1170, summary_y + 105], fill=(203, 213, 225), width=2)

    draw.text((750, summary_y + 125), "Grand Total (ZAR):", fill=(8, 84, 160), font=fonts["h2"])
    draw.text((1000, summary_y + 125), f"R {grand_total:,.2f}", fill=(8, 84, 160), font=fonts["h1"])

    # 6. Official Receiving Yard Stamp (100% Certified VERIFIED stamp)
    draw_official_stamp(draw, 80, summary_y + 10, width=580, height=150, date_str="14-Oct-2026")

    # 7. Security / Delivery Seal Box
    draw.line([50, 1650, 1190, 1650], fill=(226, 232, 240), width=2)
    footer_text = "PODZO S/4HANA Logistics Cloud • Cryptographic Hash Verification • Generated for Trip SO #2318 (Outbound Delivery #80001469)"
    draw.text((80, 1675), footer_text, fill=(148, 163, 184), font=fonts["small"])

    # Save to all relevant target locations in BOTH PDF and PNG formats
    destinations = [
        # Root workspace
        (os.path.join(ROOT_DIR, "so_2318_pod_matched.png"), os.path.join(ROOT_DIR, "so_2318_pod_matched.pdf")),
        # test-invoices directory
        (os.path.join(TEST_INVOICES_DIR, "so_2318_pod_matched.png"), os.path.join(TEST_INVOICES_DIR, "so_2318_pod_matched.pdf")),
        (os.path.join(TEST_INVOICES_DIR, "invoice_005_so_match_2318.png"), os.path.join(TEST_INVOICES_DIR, "invoice_005_so_match_2318.pdf")),
        # public/uploads/invoices (for browser UI preview and serving)
        (os.path.join(PUBLIC_INVOICES_DIR, "so_2318_pod_matched.png"), os.path.join(PUBLIC_INVOICES_DIR, "so_2318_pod_matched.pdf")),
        (os.path.join(PUBLIC_INVOICES_DIR, "invoice_005_so_match_2318.png"), os.path.join(PUBLIC_INVOICES_DIR, "invoice_005_so_match_2318.pdf")),
        # uploads/invoices
        (os.path.join(UPLOADS_INVOICES_DIR, "so_2318_pod_matched.png"), os.path.join(UPLOADS_INVOICES_DIR, "so_2318_pod_matched.pdf")),
        (os.path.join(UPLOADS_INVOICES_DIR, "invoice_005_so_match_2318.png"), os.path.join(UPLOADS_INVOICES_DIR, "invoice_005_so_match_2318.pdf")),
    ]

    for png_path, pdf_path in destinations:
        img.save(png_path, "PNG", quality=95)
        img.save(pdf_path, "PDF", resolution=150.0)
        print(f"[OK] Saved PNG: {png_path}")
        print(f"[OK] Saved PDF: {pdf_path}")

if __name__ == '__main__':
    print("Generating fully matched POD document (PDF and PNG) for First Sales Order (SO #2318)...")
    generate_so_2318_pod()
    print("\nDone! All PDF and PNG files generated successfully.")
