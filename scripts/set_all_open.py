import sqlite3

con = sqlite3.connect('server/db/podzo_portal_v3.db')
cur = con.cursor()
cur.execute("UPDATE sales_orders SET portal_status = 'OPEN', overall_status = 'A'")
cur.execute("UPDATE outbound_deliveries SET status = 'OPEN'")
cur.execute("UPDATE purchase_orders SET status = 'OPEN'")
cur.execute("DELETE FROM so_distributions")
cur.execute("DELETE FROM transport_assignments")
cur.execute("DELETE FROM review_queue")
cur.execute("DELETE FROM pod_documents")
cur.execute("DELETE FROM weight_logs")
cur.execute("DELETE FROM delivery_capture")
cur.execute("DELETE FROM delivery_invoices")
cur.execute("DELETE FROM miro_invoices")
con.commit()

print('All sales orders status:')
for row in cur.execute("SELECT id, sap_so_no, portal_status, overall_status FROM sales_orders").fetchall():
    print(row)
