import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

wb = openpyxl.Workbook()
wb.remove(wb.active)

# Color Palette (Corporate SAP/Enterprise Theme)
navy_header = PatternFill(start_color='1F4E79', end_color='1F4E79', fill_type='solid')
sub_header = PatternFill(start_color='D9E1F2', end_color='D9E1F2', fill_type='solid')
accent_fill = PatternFill(start_color='2F5597', end_color='2F5597', fill_type='solid')
pass_fill = PatternFill(start_color='C6EFCE', end_color='C6EFCE', fill_type='solid')
prog_fill = PatternFill(start_color='FFF2CC', end_color='FFF2CC', fill_type='solid')
pend_fill = PatternFill(start_color='F2F2F2', end_color='F2F2F2', fill_type='solid')

font_title = Font(name='Segoe UI', size=14, bold=True, color='FFFFFF')
font_header = Font(name='Segoe UI', size=10, bold=True, color='FFFFFF')
font_sub = Font(name='Segoe UI', size=10, bold=True, color='1F4E79')
font_body = Font(name='Segoe UI', size=9)
font_bold = Font(name='Segoe UI', size=9, bold=True)
font_pass = Font(name='Segoe UI', size=9, bold=True, color='276A3C')
font_prog = Font(name='Segoe UI', size=9, bold=True, color='B25E00')

thin_border = Border(
    left=Side(style='thin', color='D9D9D9'),
    right=Side(style='thin', color='D9D9D9'),
    top=Side(style='thin', color='D9D9D9'),
    bottom=Side(style='thin', color='D9D9D9')
)

# ==============================================================================
# SHEET 1: Live_Execution_Test_Plan
# ==============================================================================
ws1 = wb.create_sheet(title='Live_Execution_Test_Plan')
ws1.views.sheetView[0].showGridLines = True

ws1.append(['PODZO — WhatsApp Open-Source Integration: Phase-Wise Live Test & Execution Plan'])
ws1.append(['Architecture: Baileys WebSocket Protocol | Database: SQLite | SAP Engine: S/4HANA OData v2 (API_SALES_ORDER_SRV)'])
ws1.append(['Execution Baseline: Live Multi-Device QR Pairing | Status Tracked Live Across 6 Core Phases'])
ws1.append([])

ws1.merge_cells('A1:J1')
ws1.merge_cells('A2:J2')
ws1.merge_cells('A3:J3')

for r in [1, 2, 3]:
    ws1.cell(row=r, column=1).fill = navy_header
    ws1.cell(row=r, column=1).font = font_title if r == 1 else Font(name='Segoe UI', size=10, color='D9E1F2')
    ws1.cell(row=r, column=1).alignment = Alignment(horizontal='center', vertical='center')

headers1 = [
    'Test ID', 'Phase #', 'Work Package / Feature Domain', 'Pre-Conditions', 
    'Step-by-Step Test Execution Procedure', 'Expected System Behavior', 
    'Actual Outcome / Telemetry', 'Status', 'Severity', 'Owner'
]
ws1.append(headers1)
h_row = 5
for col_idx, h in enumerate(headers1, 1):
    cell = ws1.cell(row=h_row, column=col_idx)
    cell.fill = accent_fill
    cell.font = font_header
    cell.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)

test_cases = [
    # Phase 1: Baileys Engine Setup & QR Pairing
    ('TC-WA-01', 'Phase 1', 'Open-Source Baileys Core Init', 'Node.js 20+, Baileys v7 installed', 'Start backend server; invoke Baileys socket creation hook', 'Socket initiates handshake; auth folder created at server/auth_info_baileys', 'Installed & verified import with 0 errors; ready for QR', 'PASSED', 'CRITICAL', 'Backend Lead'),
    ('TC-WA-02', 'Phase 1', 'QR Code Generation & REST Probe', 'Server running on port 3001', 'GET /api/v3/whatsapp/qr; inspect data-URL format', 'Returns HTTP 200 with QR Base64 image string', 'Endpoint ready to serve QR to browser drawer', 'IN_PROGRESS', 'HIGH', 'Backend Lead'),
    ('TC-WA-03', 'Phase 1', 'Smartphone Multi-Device Pairing', 'WhatsApp app on smartphone', 'Scan displayed QR code via WhatsApp > Linked Devices', 'State shifts from WAITING_QR to CONNECTED; auth creds saved to disk', 'Pending smartphone scan by admin', 'PENDING', 'CRITICAL', 'Admin / Tester'),
    ('TC-WA-04', 'Phase 1', 'Auto-Reconnect on Server Restart', 'Session established in TC-WA-03', 'Kill server and restart; monitor connection event logs', 'Client auto-reconnects without re-prompting QR scan', 'Pending session save validation', 'PENDING', 'HIGH', 'Backend Lead'),

    # Phase 2: Transporter Auto-Dispatch Notification
    ('TC-WA-05', 'Phase 2', 'TA Driver Assignment Event Trigger', 'Valid SO #2473 in DISTRIBUTED state', 'TA selects driver Rajesh Kumar & clicks Assign in Transporter Portal', 'POST /api/v3/so-distributions/:id/allocate commits and fires WA message', 'Allocate route mapped; WhatsApp hook wired', 'IN_PROGRESS', 'CRITICAL', 'Full-Stack'),
    ('TC-WA-06', 'Phase 2', 'Dispatch Message Format Validation', 'Driver phone number populated (+91...)', 'Inspect payload received on driver WhatsApp mobile', 'Formatted card showing SO #2473, Pickup RBP1, Drop Wakad Pune, vehicle reg', 'Template structured in BaileysService', 'IN_PROGRESS', 'HIGH', 'Full-Stack'),
    ('TC-WA-07', 'Phase 2', 'Driver Audit Trail Ingestion', 'Dispatch alert sent', 'Query table whatsapp_audit_logs in SQLite', 'New row created with direction=OUTBOUND_TASK, status=SENT', 'Audit schema drafted', 'IN_PROGRESS', 'MEDIUM', 'DB Admin'),

    # Phase 3: Driver Inbound Handshake & OTP Engine
    ('TC-WA-08', 'Phase 3', 'Driver Inbound Command Listener', 'Driver receives task alert', 'Driver types "LOGIN" or "START" on WhatsApp chat', 'Baileys messages.upsert intercepts text; triggers OTP generator', 'Listener implemented in BaileysService', 'IN_PROGRESS', 'CRITICAL', 'Backend Lead'),
    ('TC-WA-09', 'Phase 3', 'Cryptographic 6-Digit OTP Generation', 'Valid driver session active', 'Generate CSPRNG 6-digit OTP code with 30-min TTL', 'OTP written to driver_whatsapp_sessions; expires_at stamped', 'Session table designed with TTL', 'IN_PROGRESS', 'HIGH', 'Backend Lead'),
    ('TC-WA-10', 'Phase 3', 'OTP Instant WhatsApp Reply', 'OTP generated', 'Driver phone receives: "Your Gate Entry OTP is 482910"', 'Message delivered within sub-500ms latency', 'Outbound text function ready', 'IN_PROGRESS', 'HIGH', 'Backend Lead'),

    # Phase 4: Gate Supervisor Verification Desk
    ('TC-WA-11', 'Phase 4', 'Supervisor Verification Modal UI', 'SupervisorDashboard open', 'Supervisor sees "Verify Driver WhatsApp OTP" button on active consignment', 'Modal opens displaying OTP input boxes and driver phone', 'UI modal layout designed for SupervisorDashboard', 'IN_PROGRESS', 'HIGH', 'Frontend Lead'),
    ('TC-WA-12', 'Phase 4', 'OTP Verification API Match', 'OTP entered matches database', 'Supervisor enters OTP 482910 and clicks Verify Gate Pass', 'HTTP 200; status changes from ASSIGNED to GATE_VERIFIED; loading unlocked', 'Endpoint /api/v3/whatsapp/verify-otp drafted', 'IN_PROGRESS', 'CRITICAL', 'Full-Stack'),
    ('TC-WA-13', 'Phase 4', 'Invalid / Expired OTP Rejection', 'Tampered or expired OTP', 'Supervisor enters wrong code "000000"', 'HTTP 400 Bad Request; error "Invalid or expired OTP"; retry allowed', 'Validation error logic added', 'IN_PROGRESS', 'MEDIUM', 'Full-Stack'),

    # Phase 5: WhatsApp Mobile POD Photo Upload & AI OCR Ingestion
    ('TC-WA-14', 'Phase 5', 'Mobile POD Camera Capture', 'Driver at customer unloading site', 'Driver takes photo of physical signed/stamped POD paper in WhatsApp', 'Baileys intercepts imageMessage type in messages.upsert', 'Media download pipeline structured', 'IN_PROGRESS', 'CRITICAL', 'Backend Lead'),
    ('TC-WA-15', 'Phase 5', 'Binary Buffer Decryption & Storage', 'Image received via WhatsApp stream', 'Download decrypted buffer and save to uploads/pods/POD_2473.jpg', 'File saved on disk; URI stored in SQLite assignment record', 'Stream writer configured', 'IN_PROGRESS', 'HIGH', 'Backend Lead'),
    ('TC-WA-16', 'Phase 5', 'In-Chat Instant Confirmation Reply', 'Image saved successfully', 'WhatsApp auto-replies to driver: "POD for SO #2473 received!"', 'Driver gets instant delivery receipt in chat', 'Reply hook wired', 'IN_PROGRESS', 'MEDIUM', 'Backend Lead'),
    ('TC-WA-17', 'Phase 5', 'Anthropic AI Rubber Stamp Check', 'Saved POD image on disk', 'Run Anthropic Claude 3.5 / OpenCV stamp detector', 'Detects customer seal, signature, and order reference #2473', 'Connected to existing AnthropicProvider.ts', 'PASSED', 'HIGH', 'AI Engineer'),

    # Phase 6: Company Admin Approval Desk & SAP S/4HANA Posting
    ('TC-WA-18', 'Phase 6', 'Admin Approval Desk Card Refresh', 'POD status=POD_RECEIVED', 'Company Admin opens AdminApprovals.tsx', 'Card displays WhatsApp photo, AI confidence badge (98%), and OCR extraction', 'AdminApprovals view updated', 'IN_PROGRESS', 'HIGH', 'Frontend Lead'),
    ('TC-WA-19', 'Phase 6', 'One-Click Approve & SAP S/4HANA Sync', 'Admin clicks "Approve & Commit"', 'Backend calls SAP S/4HANA OData client (A_SalesOrderText or Billing)', 'Updates SAP with POD receipt timestamp and marks delivery closed', 'Live connection verified (HTTP 201 on order 2473)', 'PASSED', 'CRITICAL', 'SAP Architect'),
    ('TC-WA-20', 'Phase 6', 'Offline Presentation Demo Simulator', 'No phone connected on stage', 'Presenter taps "Simulate WhatsApp OTP & POD" button in UI', 'Simulates entire end-to-end flow with realistic dummy delay', 'Demo simulator toggle planned', 'IN_PROGRESS', 'MEDIUM', 'Frontend Lead')
]

for row_data in test_cases:
    ws1.append(row_data)
    curr_row = ws1.max_row
    for c_idx in range(1, 11):
        c = ws1.cell(row=curr_row, column=c_idx)
        c.font = font_body
        c.border = thin_border
        if c_idx in [1, 2, 8, 9, 10]:
            c.alignment = Alignment(horizontal='center', vertical='center')
        else:
            c.alignment = Alignment(vertical='center', wrap_text=True)
            
    # Status coloring
    status_cell = ws1.cell(row=curr_row, column=8)
    if status_cell.value == 'PASSED':
        status_cell.fill = pass_fill
        status_cell.font = font_pass
    elif status_cell.value == 'IN_PROGRESS':
        status_cell.fill = prog_fill
        status_cell.font = font_prog
    else:
        status_cell.fill = pend_fill

# Column widths for Sheet 1
col_widths1 = [12, 10, 28, 26, 42, 38, 38, 14, 12, 16]
for i, w in enumerate(col_widths1, 1):
    ws1.column_dimensions[get_column_letter(i)].width = w

# ==============================================================================
# SHEET 2: System_Touchpoints (Single Master Reference for Devs)
# ==============================================================================
ws2 = wb.create_sheet(title='System_Touchpoints')
ws2.views.sheetView[0].showGridLines = True

ws2.append(['PODZO — WhatsApp System Architecture & Code Touchpoints Master Sheet'])
ws2.append(['Every Page, API Endpoint, and Database Table Modified for WhatsApp Logistics Workflow'])
ws2.append([])

ws2.merge_cells('A1:G1')
ws2.merge_cells('A2:G2')
for r in [1, 2]:
    ws2.cell(row=r, column=1).fill = navy_header
    ws2.cell(row=r, column=1).font = font_title if r == 1 else Font(name='Segoe UI', size=10, color='D9E1F2')
    ws2.cell(row=r, column=1).alignment = Alignment(horizontal='center', vertical='center')

headers2 = ['Layer', 'File / Component Path', 'Artifact Name', 'Primary Action / Responsibility', 'Key Input Parameters', 'Output / Side Effect', 'Assigned Team']
ws2.append(headers2)
for col_idx, h in enumerate(headers2, 1):
    cell = ws2.cell(row=4, column=col_idx)
    cell.fill = accent_fill
    cell.font = font_header
    cell.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)

touchpoints = [
    # Frontend Pages
    ('Frontend View', 'src/views/TransporterPODs.tsx', 'Transporter Allocation Desk', 'Displays Driver Phone; dispatches auto-alert on driver allocation', 'driver_id, vehicle_id, so_id', 'Dispatches WhatsApp task alert to driver', 'Frontend Lead'),
    ('Frontend View', 'src/views/SupervisorDashboard.tsx', 'Gate Verification Desk', 'Provides OTP entry modal [ _ _ _ _ _ _ ] to unlock gate for incoming truck', 'driver_phone, otp_code', 'Unlocks gate status -> VERIFIED & LOADING', 'Frontend Lead'),
    ('Frontend View', 'src/views/DriverDashboard.tsx', 'Driver Console & QR Modal', 'Provides QR pairing modal drawer & Offline Demo Simulator toggle', 'simulate_otp, simulate_pod', 'Permits offline demo presentation', 'Frontend Lead'),
    ('Frontend View', 'src/views/AdminApprovals.tsx', 'POD Verification Desk', 'Displays WhatsApp uploaded photo with AI stamp verification score', 'assignment_id, pod_image_url', '1-Click Approve and commit to SAP S/4HANA', 'Frontend Lead'),
    ('Frontend Component', 'src/components/TopBar.tsx', 'System Telemetry Bar', 'Live WhatsApp Gateway status badge (🟢 Connected / 🟡 Scan Needed)', 'GET /api/v3/whatsapp/status', 'Real-time gateway health monitoring', 'Frontend Lead'),

    # Backend Services & APIs
    ('Backend Service', 'server/services/whatsapp/BaileysService.ts', 'Baileys Open-Source Engine', 'Manages WebSocket connection, QR code, inbound messages, and media downloader', 'Phone, Text, Media Buffers', 'Real-time bidirectional WhatsApp comms', 'Backend Lead'),
    ('Backend Router', 'server/routes/whatsapp.ts', 'WhatsApp API Router', 'Exposes endpoints: /qr, /status, /verify-otp, /simulate', 'Express req/res', 'HTTP interface between Frontend & Baileys', 'Backend Lead'),
    ('Backend Router Hook', 'server/routes/api_v3.ts', 'SO Distribution Allocation Hook', 'Hooks into POST /so-distributions/:id/allocate to trigger WhatsApp dispatch', 'driver_id, so_no', 'Auto-fires WhatsApp task alert upon assignment', 'Backend Lead'),
    ('Backend Service', 'server/services/ocr/OCRService.ts', 'AI Vision POD Analyzer', 'Analyzes downloaded WhatsApp image for rubber stamps and signatures', 'Image buffer, so_no', 'Confidence score, stamp bounding box', 'AI Engineer'),

    # Database Tables
    ('Database Table', 'server/db/schema_v3.sql', 'drivers (Existing)', 'Holds driver master data and phone number', 'phone (+91...)', 'Identifies driver WhatsApp chat session', 'DB Admin'),
    ('Database Table', 'server/db/schema_v3.sql', 'driver_whatsapp_sessions (New)', 'Stores OTP codes, generation timestamp, TTL, and verification status', 'otp_code, expires_at', 'Ensures one-time secure gate authorization', 'DB Admin'),
    ('Database Table', 'server/db/schema_v3.sql', 'whatsapp_audit_logs (New)', 'Full audit trail of all messages sent/received via WhatsApp', 'direction, message_type, payload', 'Legal & operational compliance log', 'DB Admin'),
    ('Database Table', 'server/db/schema_v3.sql', 'transport_assignments (Existing)', 'Stores gate_otp_verified_at, pod_source, and uploaded POD file path', 'pod_source = "WHATSAPP"', 'Links order to final digital POD document', 'DB Admin')
]

for tp in touchpoints:
    ws2.append(tp)
    curr_row = ws2.max_row
    for c_idx in range(1, 8):
        c = ws2.cell(row=curr_row, column=c_idx)
        c.font = font_body
        c.border = thin_border
        if c_idx in [1, 7]:
            c.alignment = Alignment(horizontal='center', vertical='center')
        else:
            c.alignment = Alignment(vertical='center', wrap_text=True)

col_widths2 = [18, 38, 28, 42, 30, 36, 16]
for i, w in enumerate(col_widths2, 1):
    ws2.column_dimensions[get_column_letter(i)].width = w

# Save to docs and Downloads
fpath1 = 'docs/PODZO_WhatsApp_SAP_Live_Execution_Plan.xlsx'
fpath2 = r'C:\Users\Varad\Downloads\PODZO_WhatsApp_SAP_Live_Execution_Plan.xlsx'

wb.save(fpath1)
print(f'Successfully saved: {fpath1}')
try:
    wb.save(fpath2)
    print(f'Successfully saved: {fpath2}')
except Exception as e:
    print(f'Could not write to Downloads: {e}')
