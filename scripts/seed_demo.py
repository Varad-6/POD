import sqlite3
import json

con = sqlite3.connect('server/db/podzo_portal_v3.db')
cur = con.cursor()

# 1. so_distributions
cur.execute("INSERT OR REPLACE INTO so_distributions (id, so_id, transporter_id, distributed_by, distributed_at, status) VALUES (1, 1, 1, 1, datetime('now'), 'ASSIGNED')")
cur.execute("INSERT OR REPLACE INTO so_distributions (id, so_id, transporter_id, distributed_by, distributed_at, status) VALUES (2, 2, 1, 1, datetime('now'), 'ASSIGNED')")
cur.execute("INSERT OR REPLACE INTO so_distributions (id, so_id, transporter_id, distributed_by, distributed_at, status) VALUES (3, 3, 1, 1, datetime('now'), 'ASSIGNED')")
cur.execute("INSERT OR REPLACE INTO so_distributions (id, so_id, transporter_id, distributed_by, distributed_at, status) VALUES (4, 4, 1, 1, datetime('now'), 'ASSIGNED')")

# Ensure job_config 1 exists
cur.execute("INSERT OR REPLACE INTO job_configs (id, po_id, transporter_id, availability_window, timebound, status) VALUES (1, 1, 1, '2026-10-08', '2026-10-31', 'ASSIGNED')")

# 2. transport_assignments
cur.execute("""
INSERT OR REPLACE INTO transport_assignments (
  id, job_config_id, driver_id, vehicle_id, license_no, gstin, location, scheduled_date, status, so_distribution_id, so_id, assigned_qty, sap_delivery_no
) VALUES 
  (1, 1, 1, 1, 'DL-850912-GP', '27AABCS0001A1Z1', 'Pune Yard', date('now'), 'PENDING_POD', 1, 1, 1.0, '80001469'),
  (2, 1, 1, 1, 'DL-850912-GP', '27AABCS0001A1Z1', 'Pune Yard', date('now'), 'PENDING_POD', 2, 2, 30.0, '80001471'),
  (3, 1, 1, 1, 'DL-850912-GP', '27AABCS0001A1Z1', 'Pune Yard', date('now'), 'PENDING_POD', 3, 3, 30.0, '80001473'),
  (4, 1, 1, 1, 'DL-850912-GP', '27AABCS0001A1Z1', 'Pune Yard', date('now'), 'UNDER_REVIEW', 4, 4, 15.0, '80001474')
""")

# 3. weight_logs
for a_id, tare, gross in [(1, 10000, 11000), (2, 10000, 40000), (3, 10000, 40000), (4, 10000, 25000)]:
    cur.execute("INSERT OR REPLACE INTO weight_logs (assignment_id, stage, weight_kg, truck_detail, logged_at) VALUES (?, 'MINE_TARE', ?, 'KV44RCGP', datetime('now'))", (a_id, tare))
    cur.execute("INSERT OR REPLACE INTO weight_logs (assignment_id, stage, weight_kg, truck_detail, logged_at) VALUES (?, 'MINE_GROSS', ?, 'KV44RCGP', datetime('now'))", (a_id, gross))
    cur.execute("INSERT OR REPLACE INTO weight_logs (assignment_id, stage, weight_kg, truck_detail, logged_at) VALUES (?, 'DEST_TARE', ?, 'KV44RCGP', datetime('now'))", (a_id, tare))
    cur.execute("INSERT OR REPLACE INTO weight_logs (assignment_id, stage, weight_kg, truck_detail, logged_at) VALUES (?, 'DEST_GROSS', ?, 'KV44RCGP', datetime('now'))", (a_id, gross))
    cur.execute("INSERT OR REPLACE INTO delivery_capture (assignment_id, truck_data_json, issues_text, stamp_confirmed_bool, stamped_at) VALUES (?, ?, 'No discrepancies detected', 1, datetime('now'))", (a_id, json.dumps({'gross_kg': gross, 'tare_kg': tare, 'net_kg': gross - tare})))

# 4. pod_documents for SO 2322 (Assignment 4)
line_items = [
    {'itemNumber': 10, 'materialCode': '1702', 'description': 'pharma product 01', 'quantity': 5.0, 'uom': 'Boxes', 'unitPrice': 151.50, 'taxRatePct': 15.0, 'taxAmount': 113.63, 'lineTotal': 757.50},
    {'itemNumber': 20, 'materialCode': '1727', 'description': 'pharma product 10', 'quantity': 5.0, 'uom': 'Boxes', 'unitPrice': 151.50, 'taxRatePct': 15.0, 'taxAmount': 113.63, 'lineTotal': 757.50},
    {'itemNumber': 30, 'materialCode': '1728', 'description': 'pharma product 09', 'quantity': 5.0, 'uom': 'Boxes', 'unitPrice': 151.50, 'taxRatePct': 15.0, 'taxAmount': 113.63, 'lineTotal': 757.50}
]

cur.execute("""
INSERT OR REPLACE INTO pod_documents (
  assignment_id, pod_file_url, scanned_pod_url, ocr_waybill_extracted, ocr_weight_extracted,
  ocr_confidence_pct, match_status, ocr_invoice_no, ocr_vendor_name,
  ocr_po_no, ocr_material, ocr_quantity, ocr_total_amount, ocr_tax_amount,
  ocr_line_items_json, ocr_raw_text, ocr_provider, ocr_processing_status,
  ocr_stamped_bool, ocr_stamp_text, ocr_processed_at
) VALUES (
  4, '/salesorderinvoice/sales order 2322 po.png', '/salesorderinvoice/sales order 2322 po.png', '80001474', 15.0,
  99.4, 'MATCH', 'INV-2026-0001', 'Sipho Transport Services',
  '2322', 'pharma product 01, pharma product 10, pharma product 09', 15.0, 2613.38, 340.88,
  ?, 'SO #2322 Stamped Verified', 'ANTHROPIC', 'EXTRACTED',
  1, 'OFFLOAD RECEIVED & WEIGHED • CUSTOMER YARD GATE 01 • STAMPED & VERIFIED', datetime('now')
)
""", (json.dumps(line_items),))

# 5. review_queue
cur.execute("INSERT OR REPLACE INTO review_queue (id, assignment_id, flag_reason, status, blocks_miro_bool) VALUES (1, 4, 'AWAITING_CA_VERIFY', 'OPEN', 0)")

# 6. sales_orders
cur.execute("UPDATE sales_orders SET portal_status = 'IN_TRANSIT' WHERE id IN (1, 2, 3)")
cur.execute("UPDATE sales_orders SET portal_status = 'POD_VERIFICATION' WHERE id = 4")

con.commit()
print('Successfully seeded 4 assignments + 1 reviewed POD in SQLite!')
