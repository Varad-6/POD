# REPOSITORY CLEANUP PLAN

> **Role:** Solution Architect + Senior Developer + QA Lead  
> **Status:** Awaiting User Approval (PHASE 2)  
> **Target Branch:** `chore/repo-cleanup`  
> **Total Candidates for Deletion:** **259 files** (~**15.04 MB**)  
> **Total Files Kept (Active Core):** **107 files**  
> **Total Items in Needs Review:** **48 files**

---

## 1. Executive Summary & Impact Analysis

A full, multi-pass forensic audit of the repository was conducted across git history, runtime entry points (`index.html`, `src/main.tsx`, `server/index.ts`), SAP deployment manifests (`manifest.yml`, `mta.yaml`), and runtime API endpoints.

The repository accumulated significant technical debt, including:
1. **QA & Test Artifacts**: Playwright test suites, full-page screenshot dumps, and test runners that are not executed during build/deployment.
2. **Duplicate & Typo Directories**: An entire duplicate typo directory `slaesorderinvoice/` (exact copy of `salesorderinvoice/`), and multiple iterations of HTML architecture diagrams (`arch_diagram_v1..v4.html`).
3. **Committed Database Binaries**: SQLite database binary files (`db/pod_database.db*`) and legacy v1 seed schemas.
4. **Ad-hoc Python Scripts**: 28 root-level Python scripts used for one-off diagram rendering, sample document creation, and testing that are decoupled from the Node/Express/Vite production application.
5. **Dead UI Components & Legacy v1 Routes**: Superseded login and admin views, unused UI components (`Checkbox`, `FilterBar`, `Pagination`, `SignaturePad`, `WeightVarianceCard`), unrouted pages, and deprecated OCR providers (`TesseractProvider`).

---

## 2. Deletion Manifest Grouped by Category

### A. Tests & QA Artifacts
- **Count:** 16 files
- **Total Size Freed:** 824.0 KB (0.80 MB)

| Path | Size (Bytes) | Reason | Proof It's Unused |
| :--- | :--- | :--- | :--- |
| `audit_runner.js` | 7380 | Test and QA execution file or test result artifact | Zero imports from runtime code; standalone test harness |
| `e2e_live_test.spec.ts` | 3767 | Test and QA execution file or test result artifact | Zero imports from runtime code; standalone test harness |
| `joule/podzo_capability/tests/features/ca_skills.feature` | 790 | Test and QA execution file or test result artifact | Zero imports from runtime code; standalone test harness |
| `joule/podzo_capability/tests/features/cr_skills.feature` | 465 | Test and QA execution file or test result artifact | Zero imports from runtime code; standalone test harness |
| `joule/podzo_capability/tests/features/ta_skills.feature` | 840 | Test and QA execution file or test result artifact | Zero imports from runtime code; standalone test harness |
| `scratch_test_flow.ts` | 5141 | Test and QA execution file or test result artifact | Zero imports from runtime code; standalone test harness |
| `scratch_test_target_flow.ts` | 9929 | Test and QA execution file or test result artifact | Zero imports from runtime code; standalone test harness |
| `test-ocr-scenarios.ts` | 18828 | Test and QA execution file or test result artifact | Zero imports from runtime code; standalone test harness |
| `test-results/.last-run.json` | 45 | Test and QA execution file or test result artifact | Zero imports from runtime code; standalone test harness |
| `test-results/admin_dashboard_fullscreen.png` | 65455 | Test and QA execution file or test result artifact | Zero imports from runtime code; standalone test harness |
| `test-results/admin_verification_desk.png` | 159881 | Test and QA execution file or test result artifact | Zero imports from runtime code; standalone test harness |
| `test-results/login_full_screen.png` | 532446 | Test and QA execution file or test result artifact | Zero imports from runtime code; standalone test harness |
| `test_checkbox_verified.cjs` | 5883 | Test and QA execution file or test result artifact | Zero imports from runtime code; standalone test harness |
| `test_comprehensive_qa.cjs` | 17594 | Test and QA execution file or test result artifact | Zero imports from runtime code; standalone test harness |
| `test_workflow_e2e_full.cjs` | 4888 | Test and QA execution file or test result artifact | Zero imports from runtime code; standalone test harness |
| `tests/e2e_senior_verification.spec.ts` | 10452 | Test and QA execution file or test result artifact | Zero imports from runtime code; standalone test harness |

---

### B. Generated / System-made Docs
- **Count:** 19 files
- **Total Size Freed:** 282.1 KB (0.28 MB)

| Path | Size (Bytes) | Reason | Proof It's Unused |
| :--- | :--- | :--- | :--- |
| `.agents/rules/transporter-portal-senior-dev-prompt.md` | 13898 | Outdated plan, AI prompt dump, or generated report | Internal documentation not required to build, run, or deploy |
| `CHANGELOG.md` | 9360 | Outdated plan, AI prompt dump, or generated report | Internal documentation not required to build, run, or deploy |
| `PLAN.md` | 45275 | Outdated plan, AI prompt dump, or generated report | Internal documentation not required to build, run, or deploy |
| `PODZO_Joule_Skill_Blueprint.md` | 17989 | Outdated plan, AI prompt dump, or generated report | Internal documentation not required to build, run, or deploy |
| `PODZO_MINIMAL_VIBE_PROMPT.md` | 8129 | Outdated plan, AI prompt dump, or generated report | Internal documentation not required to build, run, or deploy |
| `PODZO_PROJECT_KNOWLEDGE.md` | 29769 | Outdated plan, AI prompt dump, or generated report | Internal documentation not required to build, run, or deploy |
| `PODZO_PROJECT_REVIEW.md` | 9290 | Outdated plan, AI prompt dump, or generated report | Internal documentation not required to build, run, or deploy |
| `PODZO_Presales_Spoken_Demo_Guide.docx` | 44287 | Outdated plan, AI prompt dump, or generated report | Internal documentation not required to build, run, or deploy |
| `PODZO_VIBE_BUILD_PROMPT.md` | 30837 | Outdated plan, AI prompt dump, or generated report | Internal documentation not required to build, run, or deploy |
| `SAP_REAL_DATA_PLAN.md` | 5811 | Outdated plan, AI prompt dump, or generated report | Internal documentation not required to build, run, or deploy |
| `SOP.md` | 11359 | Outdated plan, AI prompt dump, or generated report | Internal documentation not required to build, run, or deploy |
| `Transporter-Portal-Demo-Scope.md` | 3192 | Outdated plan, AI prompt dump, or generated report | Internal documentation not required to build, run, or deploy |
| `detailed_presentation_script.md` | 13894 | Outdated plan, AI prompt dump, or generated report | Internal documentation not required to build, run, or deploy |
| `docs/POD_FINAL_TRANSFORMATION_REPORT.md` | 4467 | Outdated plan, AI prompt dump, or generated report | Internal documentation not required to build, run, or deploy |
| `docs/POD_FORENSIC_ANALYSIS.md` | 14527 | Outdated plan, AI prompt dump, or generated report | Internal documentation not required to build, run, or deploy |
| `docs/POD_IMPLEMENTATION_PLAN.md` | 11654 | Outdated plan, AI prompt dump, or generated report | Internal documentation not required to build, run, or deploy |
| `docs/POD_SAP_VALIDATION.md` | 10266 | Outdated plan, AI prompt dump, or generated report | Internal documentation not required to build, run, or deploy |
| `joule/Readme.md` | 3053 | Outdated plan, AI prompt dump, or generated report | Internal documentation not required to build, run, or deploy |
| `logins.md` | 1767 | Outdated plan, AI prompt dump, or generated report | Internal documentation not required to build, run, or deploy |

---

### C. Media (Unused Images & PDFs)
- **Count:** 49 files
- **Total Size Freed:** 7043.5 KB (6.88 MB)

| Path | Size (Bytes) | Reason | Proof It's Unused |
| :--- | :--- | :--- | :--- |
| `public/favicon-64x64.png` | 5287 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/favicon.svg` | 9522 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/icons.svg` | 5055 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/podzo-logo.png` | 697275 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/screenshots/01_login.png` | 372793 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/screenshots/02_transporter_dashboard.png` | 79023 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/screenshots/03_po_accept_esign.png` | 141920 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/screenshots/04_pod_upload_ocr.png` | 137734 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/screenshots/05_transporter_invoices.png` | 108584 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/screenshots/06_admin_dashboard.png` | 74646 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/screenshots/07_admin_approvals.png` | 68303 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/screenshots/08_admin_invoices.png` | 59280 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/screenshots/09_weighbridge_entry.png` | 93226 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/uploads/biltys/bilty_sample.svg` | 4542 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/uploads/invoices/invoice_001_full_match.pdf` | 164946 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/uploads/invoices/invoice_005_so_match_2318.pdf` | 147678 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/uploads/invoices/invoice_sample.png` | 678788 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/uploads/invoices/so_2318_pod_matched.pdf` | 147666 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/uploads/invoices/so_2318_pod_matched.png` | 127047 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/uploads/invoices/so_2322_pod_matched.pdf` | 164940 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/uploads/invoices/so_2322_pod_matched.png` | 148639 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/uploads/pods/pod_corrected.svg` | 2293 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/uploads/pods/pod_mismatch.svg` | 3560 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/uploads/pods/pod_sample.png` | 758976 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `public/uploads/pods/pod_sample.svg` | 3646 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `so_2318_pod_matched.pdf` | 147666 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `so_2318_pod_matched.png` | 127047 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `so_2322_pod_matched.pdf` | 164940 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `so_2322_pod_matched.png` | 148639 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `src/assets/hero.png` | 13057 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `src/assets/react.svg` | 4126 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `src/assets/vite.svg` | 8710 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `test-invoices/invoice_001_full_match.pdf` | 164946 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `test-invoices/invoice_001_full_match.png` | 148639 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `test-invoices/invoice_002_unstamped_mismatch.png` | 133339 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `test-invoices/invoice_003_qty_match_30tons.png` | 139076 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `test-invoices/invoice_004_qty_mismatch_overload.png` | 138943 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `test-invoices/invoice_005_so_match_2318.pdf` | 147678 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `test-invoices/invoice_005_so_match_2318.png` | 127047 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `test-invoices/invoice_006_so_mismatch_wrong_order.png` | 137887 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `test-invoices/invoice_007_carrier_match_sipho.png` | 140433 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `test-invoices/invoice_008_carrier_mismatch_uncertified.png` | 139432 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `test-invoices/invoice_009_multi_item_match_dpworld.png` | 134704 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `test-invoices/invoice_010_financial_mismatch_inflated.png` | 137362 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `test-invoices/invoice_011_blurry_low_quality.png` | 115166 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `test-invoices/so_2318_pod_matched.pdf` | 147666 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `test-invoices/so_2318_pod_matched.png` | 127047 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `test-invoices/so_2322_pod_matched.pdf` | 164940 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |
| `test-invoices/so_2322_pod_matched.png` | 148639 | Unreferenced media asset or test upload copy | No references found in active frontend or backend source files |

---

### D. Duplicates & Iterative Copies
- **Count:** 13 files
- **Total Size Freed:** 1492.7 KB (1.46 MB)

| Path | Size (Bytes) | Reason | Proof It's Unused |
| :--- | :--- | :--- | :--- |
| `arch_diagram.html` | 21316 | Iterative duplicate HTML architecture diagrams | Superseded diagram iterations, not referenced by app |
| `arch_diagram_v2.html` | 28354 | Iterative duplicate HTML architecture diagrams | Superseded diagram iterations, not referenced by app |
| `arch_diagram_v3.html` | 32273 | Iterative duplicate HTML architecture diagrams | Superseded diagram iterations, not referenced by app |
| `arch_diagram_v4.html` | 32126 | Iterative duplicate HTML architecture diagrams | Superseded diagram iterations, not referenced by app |
| `slaesorderinvoice/README.md` | 33 | Byte-for-byte typo duplicate of salesorderinvoice/ | Identical sha256 hash to salesorderinvoice counterpart |
| `slaesorderinvoice/sales order 2318 po.pdf` | 177122 | Byte-for-byte typo duplicate of salesorderinvoice/ | Identical sha256 hash to salesorderinvoice counterpart |
| `slaesorderinvoice/sales order 2318 po.png` | 150137 | Byte-for-byte typo duplicate of salesorderinvoice/ | Identical sha256 hash to salesorderinvoice counterpart |
| `slaesorderinvoice/sales order 2320 po.pdf` | 195364 | Byte-for-byte typo duplicate of salesorderinvoice/ | Identical sha256 hash to salesorderinvoice counterpart |
| `slaesorderinvoice/sales order 2320 po.png` | 169741 | Byte-for-byte typo duplicate of salesorderinvoice/ | Identical sha256 hash to salesorderinvoice counterpart |
| `slaesorderinvoice/sales order 2321 po.pdf` | 192533 | Byte-for-byte typo duplicate of salesorderinvoice/ | Identical sha256 hash to salesorderinvoice counterpart |
| `slaesorderinvoice/sales order 2321 po.png` | 163696 | Byte-for-byte typo duplicate of salesorderinvoice/ | Identical sha256 hash to salesorderinvoice counterpart |
| `slaesorderinvoice/sales order 2322 po.pdf` | 194829 | Byte-for-byte typo duplicate of salesorderinvoice/ | Identical sha256 hash to salesorderinvoice counterpart |
| `slaesorderinvoice/sales order 2322 po.png` | 170982 | Byte-for-byte typo duplicate of salesorderinvoice/ | Identical sha256 hash to salesorderinvoice counterpart |

---

### E. Dead Code & Ad-hoc Scripts
- **Count:** 48 files
- **Total Size Freed:** 693.7 KB (0.68 MB)

| Path | Size (Bytes) | Reason | Proof It's Unused |
| :--- | :--- | :--- | :--- |
| `build_perfect_docx.py` | 18457 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `convert_to_docx.py` | 9614 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `create_distribution_flow_img.py` | 4020 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `do_copy.cjs` | 373 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `generate_all_so_pods.py` | 14007 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `generate_drawio_flow.py` | 45197 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `generate_first_so_pod.py` | 9866 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `generate_joule_2page_doc.py` | 29408 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `generate_joule_one_pager.py` | 18391 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `generate_podzo_arch_drawio.py` | 57499 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `generate_so_2322_pod.py` | 10725 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `generate_ucr_submission_pdf.py` | 50238 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `generate_workflow_image.py` | 37742 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `query_db.py` | 707 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `read_excel.py` | 370 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `render_arch_diagram.py` | 21617 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `render_drawio_image.py` | 2395 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `render_exact_arch_diagram.py` | 31963 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `render_full_arch_diagram.py` | 28103 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `render_perfect_arch_diagram.py` | 31838 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `scratch_reset.ts` | 1283 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `scripts/seed_demo.py` | 4895 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `scripts/set_all_open.py` | 807 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `server/db/database.ts` | 5260 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `server/db/reset_db_v3.ts` | 1496 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `server/db/schema.sql` | 3706 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `server/routes/api.ts` | 3478 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `server/services/ocr/TesseractProvider.ts` | 8193 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `server/services/ocr/python_ocr_engine.py` | 13553 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `src/App.css` | 3075 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `src/components/Checkbox.tsx` | 3789 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `src/components/ConsolidatedContractPoForm.tsx` | 16456 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `src/components/FilterBar.tsx` | 7084 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `src/components/JouleWidget.tsx` | 21665 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `src/components/LoadingSpinner.tsx` | 1256 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `src/components/Pagination.tsx` | 6450 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `src/components/SignaturePad.tsx` | 4554 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `src/components/WeightVarianceCard.tsx` | 10986 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `src/components/branding/ContractPoSelector.tsx` | 3155 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `src/contexts/AuthContext.tsx` | 1543 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `src/lib/api.ts` | 15094 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `src/utils/weightCalculator.ts` | 4649 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `src/views/AdminContracts.tsx` | 54821 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `src/views/Login.tsx` | 13008 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `src/views/TransporterPOs.tsx` | 52520 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `stage_all_consignments.py` | 3228 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `test-invoices/generate_test_invoices.py` | 21302 | Unused file, dead component/service, or ad-hoc script | Unreferenced across active routes and server endpoints |
| `src/components/Footer.tsx` | 527 | Unrendered footer component (unused import in App.tsx, only used in dead Login.tsx/AdminContracts.tsx) | Zero render locations across active view components; oxlint unused import warning |

---

### G. Junk Folders & Presentation Dumps
- **Count:** 21 files
- **Total Size Freed:** 2438.4 KB (2.38 MB)

| Path | Size (Bytes) | Reason | Proof It's Unused |
| :--- | :--- | :--- | :--- |
| `__pycache__/build_perfect_docx.cpython-314.pyc` | 20419 | Committed Python bytecode cache | Python interpreter generated cache |
| `podzo_workflow_diagram.html` | 37910 | Static presentation/pitch deck HTML dumps | Not loaded by Vite app or Express server |
| `public/production_pitch_deck.html` | 52268 | Static presentation/pitch deck HTML dumps | Not loaded by Vite app or Express server |
| `scratch/.env` | 0 | Temporary scratch files and test scripts | Manual scratchpad folder, no runtime references |
| `scratch/apply_pod_stamps.py` | 2610 | Temporary scratch files and test scripts | Manual scratchpad folder, no runtime references |
| `scratch/biltys/bilty_sample.png` | 800809 | Temporary scratch files and test scripts | Manual scratchpad folder, no runtime references |
| `scratch/copy_deck_assets.js` | 871 | Temporary scratch files and test scripts | Manual scratchpad folder, no runtime references |
| `scratch/copy_to_artifacts.js` | 529 | Temporary scratch files and test scripts | Manual scratchpad folder, no runtime references |
| `scratch/create_presentation.py` | 38269 | Temporary scratch files and test scripts | Manual scratchpad folder, no runtime references |
| `scratch/dummy_invoice.pdf` | 33 | Temporary scratch files and test scripts | Manual scratchpad folder, no runtime references |
| `scratch/e2e_test.js` | 21637 | Temporary scratch files and test scripts | Manual scratchpad folder, no runtime references |
| `scratch/generate_overview_doc.py` | 37625 | Temporary scratch files and test scripts | Manual scratchpad folder, no runtime references |
| `scratch/invoices/invoice_sample.png` | 678788 | Temporary scratch files and test scripts | Manual scratchpad folder, no runtime references |
| `scratch/pods/pod_sample.png` | 758976 | Temporary scratch files and test scripts | Manual scratchpad folder, no runtime references |
| `scratch/take_screenshots.js` | 4501 | Temporary scratch files and test scripts | Manual scratchpad folder, no runtime references |
| `scratch/test-flow.js` | 11345 | Temporary scratch files and test scripts | Manual scratchpad folder, no runtime references |
| `scratch/test_full_system_loop.ts` | 15529 | Temporary scratch files and test scripts | Manual scratchpad folder, no runtime references |
| `scratch/test_review_approve_reject.ts` | 5721 | Temporary scratch files and test scripts | Manual scratchpad folder, no runtime references |
| `scratch/test_weighbridge_sequence.ts` | 7513 | Temporary scratch files and test scripts | Manual scratchpad folder, no runtime references |
| `scratch/verify_reset.js` | 1513 | Temporary scratch files and test scripts | Manual scratchpad folder, no runtime references |
| `scratch/wb_998807.pdf` | 40 | Temporary scratch files and test scripts | Manual scratchpad folder, no runtime references |

---

### H. Data Dumps & Mock Files
- **Count:** 93 files
- **Total Size Freed:** 2623.3 KB (2.56 MB)

| Path | Size (Bytes) | Reason | Proof It's Unused |
| :--- | :--- | :--- | :--- |
| `db/mockData.js` | 6921 | Committed SQLite database binaries and legacy mock data | App dynamically initializes server/db/podzo_portal_v3.db on boot |
| `db/pod_database.db` | 4096 | Committed SQLite database binaries and legacy mock data | App dynamically initializes server/db/podzo_portal_v3.db on boot |
| `db/pod_database.db-shm` | 32768 | Committed SQLite database binaries and legacy mock data | App dynamically initializes server/db/podzo_portal_v3.db on boot |
| `db/pod_database.db-wal` | 428512 | Committed SQLite database binaries and legacy mock data | App dynamically initializes server/db/podzo_portal_v3.db on boot |
| `demo-data/documents/bilty/BLT-778899_po_4500001714.svg` | 4542 | Demo documents SVG and manifest dump directory | No references in active v3 codebase |
| `demo-data/documents/manifest.json` | 2107 | Demo documents SVG and manifest dump directory | No references in active v3 codebase |
| `demo-data/documents/pod/pod_po_4500001714_match.svg` | 3646 | Demo documents SVG and manifest dump directory | No references in active v3 codebase |
| `demo-data/documents/pod/pod_po_4500001715_corrected_v2.svg` | 2293 | Demo documents SVG and manifest dump directory | No references in active v3 codebase |
| `demo-data/documents/pod/pod_po_4500001715_mismatch_v1.svg` | 3560 | Demo documents SVG and manifest dump directory | No references in active v3 codebase |
| `mock-data/contracts-index.json` | 1590 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/contracts/contract-40000014.json` | 387 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/contracts/contract-40000015.json` | 368 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/contracts/contract-40000016.json` | 358 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/contracts/contract-40000017.json` | 350 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/invoices-index.json` | 4736 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/invoices/invoice-INV-2026-0001.json` | 238 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/invoices/invoice-INV-2026-0002.json` | 239 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/invoices/invoice-INV-2026-0003.json` | 228 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/invoices/invoice-INV-2026-0004.json` | 239 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/invoices/invoice-INV-2026-0005.json` | 239 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/invoices/invoice-INV-2026-0006.json` | 237 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/invoices/invoice-INV-2026-0007.json` | 229 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/invoices/invoice-INV-2026-0008.json` | 226 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/invoices/invoice-INV-2026-0009.json` | 227 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/invoices/invoice-INV-2026-0010.json` | 226 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/invoices/invoice-INV-2026-0011.json` | 237 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/invoices/invoice-INV-2026-0012.json` | 237 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/invoices/invoice-INV-2026-0013.json` | 254 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/invoices/invoice-INV-2026-0014.json` | 251 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/invoices/invoice-INV-2026-0015.json` | 256 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/invoices/invoice-INV-2026-0016.json` | 257 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/invoices/invoice-INV-2026-0017.json` | 237 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/invoices/invoice-INV-2026-0018.json` | 226 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pods-index.json` | 12868 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pods/pod-WB-998801.json` | 674 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pods/pod-WB-998802.json` | 663 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pods/pod-WB-998803.json` | 678 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pods/pod-WB-998804.json` | 666 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pods/pod-WB-998805.json` | 670 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pods/pod-WB-998806.json` | 666 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pods/pod-WB-998807.json` | 669 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pods/pod-WB-998808.json` | 668 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pods/pod-WB-998809.json` | 671 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pods/pod-WB-998810.json` | 659 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pods/pod-WB-998811.json` | 689 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pods/pod-WB-998812.json` | 669 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pods/pod-WB-998813.json` | 670 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pods/pod-WB-998814.json` | 653 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pods/pod-WB-998815.json` | 657 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pods/pod-WB-998816.json` | 642 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pods/pod-WB-998817.json` | 645 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pods/pod-WB-998818.json` | 674 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pos-index.json` | 9532 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pos/po-PO-41000001.json` | 456 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pos/po-PO-41000002.json` | 518 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pos/po-PO-41000003.json` | 498 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pos/po-PO-41000004.json` | 496 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pos/po-PO-41000005.json` | 486 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pos/po-PO-41000006.json` | 486 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pos/po-PO-41000007.json` | 477 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pos/po-PO-41000008.json` | 476 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pos/po-PO-41000009.json` | 477 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pos/po-PO-41000010.json` | 522 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pos/po-PO-41000011.json` | 527 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pos/po-PO-41000012.json` | 499 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pos/po-PO-41000013.json` | 495 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pos/po-PO-41000014.json` | 486 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pos/po-PO-41000015.json` | 485 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pos/po-PO-41000016.json` | 478 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pos/po-PO-41000017.json` | 478 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `mock-data/pos/po-PO-41000018.json` | 527 | Legacy mock data JSON dump directory | No references in active v3 codebase |
| `public/demo-files/INV-2026-0013.pdf` | 54699 | Unreferenced demo document files | Only referenced in dead mockData.ts |
| `public/demo-files/INV-2026-0014.pdf` | 54509 | Unreferenced demo document files | Only referenced in dead mockData.ts |
| `public/demo-files/INV-2026-0015.pdf` | 54562 | Unreferenced demo document files | Only referenced in dead mockData.ts |
| `public/demo-files/INV-2026-0016.pdf` | 53948 | Unreferenced demo document files | Only referenced in dead mockData.ts |
| `public/demo-files/WB-998801.jpg` | 110042 | Unreferenced demo document files | Only referenced in dead mockData.ts |
| `public/demo-files/WB-998802.jpg` | 110241 | Unreferenced demo document files | Only referenced in dead mockData.ts |
| `public/demo-files/WB-998803.jpg` | 111206 | Unreferenced demo document files | Only referenced in dead mockData.ts |
| `public/demo-files/WB-998804.jpg` | 110499 | Unreferenced demo document files | Only referenced in dead mockData.ts |
| `public/demo-files/WB-998805.jpg` | 109063 | Unreferenced demo document files | Only referenced in dead mockData.ts |
| `public/demo-files/WB-998806.jpg` | 107998 | Unreferenced demo document files | Only referenced in dead mockData.ts |
| `public/demo-files/WB-998807.jpg` | 107736 | Unreferenced demo document files | Only referenced in dead mockData.ts |
| `public/demo-files/WB-998808.jpg` | 107539 | Unreferenced demo document files | Only referenced in dead mockData.ts |
| `public/demo-files/WB-998809.jpg` | 67526 | Unreferenced demo document files | Only referenced in dead mockData.ts |
| `public/demo-files/WB-998810.jpg` | 109489 | Unreferenced demo document files | Only referenced in dead mockData.ts |
| `public/demo-files/WB-998811.jpg` | 110176 | Unreferenced demo document files | Only referenced in dead mockData.ts |
| `public/demo-files/WB-998812.jpg` | 110825 | Unreferenced demo document files | Only referenced in dead mockData.ts |
| `public/demo-files/WB-998813.jpg` | 110706 | Unreferenced demo document files | Only referenced in dead mockData.ts |
| `public/demo-files/WB-998814.jpg` | 108319 | Unreferenced demo document files | Only referenced in dead mockData.ts |
| `public/demo-files/WB-998815.jpg` | 108762 | Unreferenced demo document files | Only referenced in dead mockData.ts |
| `public/demo-files/WB-998816.jpg` | 107228 | Unreferenced demo document files | Only referenced in dead mockData.ts |
| `public/demo-files/WB-998817.jpg` | 107143 | Unreferenced demo document files | Only referenced in dead mockData.ts |
| `public/demo-files/WB-998818.jpg` | 110324 | Unreferenced demo document files | Only referenced in dead mockData.ts |

---

## 3. KEPT List (Media, Docs, & Configs Retained)

Every item below was rigorously validated against runtime imports, build configurations, and deployment descriptors.

| Path | Size (Bytes) | Category / Type | Reason Retained | Referenced In |
| :--- | :--- | :--- | :--- | :--- |
| `package.json` | 1269 | Active Core Asset | Application package manifest | `npm/node` |
| `package-lock.json` | 119776 | Active Core Asset | NPM lockfile | `npm` |
| `tsconfig.json` | 126 | Active Core Asset | TypeScript root config | `tsc` |
| `tsconfig.app.json` | 684 | Active Core Asset | TypeScript app config | `tsconfig.json` |
| `tsconfig.node.json` | 581 | Active Core Asset | TypeScript node config | `tsconfig.json` |
| `vite.config.ts` | 888 | Active Core Asset | Vite build config | `vite` |
| `.oxlintrc.json` | 253 | Active Core Asset | Linter config | `oxlint` |
| `.gitignore` | 532 | Active Core Asset | Git ignore rules | `git` |
| `.env.example` | 1501 | Active Core Asset | Environment template | `developer setup` |
| `.env.production` | 80 | Active Core Asset | Production environment template | `deploy` |
| `README.md` | 9126 | Active Core Asset | Primary project documentation | `repo root` |
| `index.html` | 747 | Active Core Asset | Vite single page entry HTML | `vite` |
| `manifest.yml` | 1042 | Active Core Asset | Cloud Foundry deployment manifest for SAP BTP | `cf push` |
| `mta.yaml` | 1345 | Active Core Asset | Multi-Target Application deployment descriptor | `mbt build` |
| `xs-security.json` | 166 | Active Core Asset | SAP BTP XSUAA authorization descriptor | `cf / BTP` |
| `.cfignore` | 47 | Active Core Asset | Cloud Foundry ignore rules | `cf push` |
| `public/Staticfile` | 20 | Active Core Asset | Nginx static buildpack config | `cf staticfile` |
| `public/manifest.json` | 1034 | Active Core Asset | Web app manifest | `index.html` |
| `public/xs-app.json` | 452 | Active Core Asset | SAP Approuter routing configuration | `SAP BTP` |
| `sap_btp_static_deploy_guide.md` | 4135 | Active Core Asset | Active deployment guide for SAP BTP | `Deployment docs` |
| `sap_btp_step_by_step_commands.md` | 4178 | Active Core Asset | Active deployment commands for SAP BTP | `Deployment docs` |
| `public/favicon.ico` | 12833 | Active Core Asset | Browser favicon | `index.html` |
| `public/branding/podzo-logo-compact.png` | 308547 | Active Core Asset | Application branding header logo | `src/components/branding/PodzoLogo.tsx` |
| `public/branding/podzo-logo-full.png` | 697275 | Active Core Asset | Application login and portal brand logo | `src/components/branding/PodzoLogo.tsx` |
| `public/branding/podzo-mark.png` | 64431 | Active Core Asset | Brand icon mark | `index.html, src/components/branding/PodzoLogo.tsx` |
| `public/uploads/biltys/bilty_sample.png` | 800809 | Active Core Asset | Supervisor gate check demonstration bilty | `src/views/SupervisorDashboard.tsx` |
| `public/uploads/contracts/ctr_4600000017.pdf` | 952 | Active Core Asset | Database seed contract PDF attachment | `server/db/seed_v3.sql` |
| `public/uploads/contracts/ctr_4600000018.pdf` | 952 | Active Core Asset | Database seed contract PDF attachment | `server/db/seed_v3.sql` |
| `public/uploads/contracts/ctr_4600000019.pdf` | 952 | Active Core Asset | Database seed contract PDF attachment | `server/db/seed_v3.sql` |
| `public/uploads/contracts/ctr_4600000020.pdf` | 952 | Active Core Asset | Database seed contract PDF attachment | `server/db/seed_v3.sql` |
| `public/uploads/contracts/ctr_4600000021.pdf` | 952 | Active Core Asset | Database seed contract PDF attachment | `server/db/seed_v3.sql` |
| `public/uploads/invoices/invoice_001_full_match.png` | 148639 | Active Core Asset | Driver OCR demo test invoice scenario | `src/views/DriverDashboard.tsx` |
| `public/uploads/invoices/invoice_002_unstamped_mismatch.png` | 133339 | Active Core Asset | Driver OCR demo test invoice scenario | `src/views/DriverDashboard.tsx` |
| `public/uploads/invoices/invoice_003_qty_match_30tons.png` | 139076 | Active Core Asset | Driver OCR demo test invoice scenario | `src/views/DriverDashboard.tsx` |
| `public/uploads/invoices/invoice_004_qty_mismatch_overload.png` | 138943 | Active Core Asset | Driver OCR demo test invoice scenario | `src/views/DriverDashboard.tsx` |
| `public/uploads/invoices/invoice_005_so_match_2318.png` | 127047 | Active Core Asset | Driver OCR demo test invoice scenario | `src/views/DriverDashboard.tsx` |
| `public/uploads/invoices/invoice_006_so_mismatch_wrong_order.png` | 137887 | Active Core Asset | Driver OCR demo test invoice scenario | `src/views/DriverDashboard.tsx` |
| `public/uploads/invoices/invoice_007_carrier_match_sipho.png` | 140433 | Active Core Asset | Driver OCR demo test invoice scenario | `src/views/DriverDashboard.tsx` |
| `public/uploads/invoices/invoice_008_carrier_mismatch_uncertified.png` | 139432 | Active Core Asset | Driver OCR demo test invoice scenario | `src/views/DriverDashboard.tsx` |
| `public/uploads/invoices/invoice_009_multi_item_match_dpworld.png` | 134704 | Active Core Asset | Driver OCR demo test invoice scenario | `src/views/DriverDashboard.tsx` |
| `public/uploads/invoices/invoice_010_financial_mismatch_inflated.png` | 137362 | Active Core Asset | Driver OCR demo test invoice scenario | `src/views/DriverDashboard.tsx` |
| `public/uploads/invoices/invoice_011_blurry_low_quality.png` | 115166 | Active Core Asset | Driver OCR demo test invoice scenario | `src/views/DriverDashboard.tsx` |
| `server/index.ts` | 6274 | Active Core Asset | Backend Express v3 server entry point | `package.json (npm run server)` |
| `server/db/database_v2.ts` | 1771 | Active Core Asset | Database v2 compatibility initializer | `server/index.ts` |
| `server/db/database_v3.ts` | 27742 | Active Core Asset | Primary Database v3 initializer | `server/index.ts` |
| `server/db/schema_v2.sql` | 19174 | Active Core Asset | Database v2 schema definition | `server/db/database_v2.ts` |
| `server/db/schema_v3.sql` | 22483 | Active Core Asset | Database v3 schema definition | `server/db/database_v3.ts` |
| `server/db/seed_v2.sql` | 10955 | Active Core Asset | Database v2 seed data | `server/db/database_v2.ts` |
| `server/db/seed_v3.sql` | 9557 | Active Core Asset | Database v3 seed data | `server/db/database_v3.ts` |
| `server/middleware/auth.ts` | 2442 | Active Core Asset | v2 authentication middleware | `server/routes/*` |
| `server/middleware/auth_v3.ts` | 2272 | Active Core Asset | v3 authentication middleware | `server/routes/api_v3.ts, auth_v3.ts` |
| `server/routes/auth.ts` | 2627 | Active Core Asset | v2 auth routes | `server/index.ts` |
| `server/routes/auth_v3.ts` | 2468 | Active Core Asset | v3 auth routes | `server/index.ts` |
| `server/routes/api_v3.ts` | 190929 | Active Core Asset | Primary REST API v3 routes | `server/index.ts` |
| `server/routes/contracts.ts` | 3677 | Active Core Asset | v2 contract routes | `server/index.ts` |
| `server/routes/dashboard.ts` | 6175 | Active Core Asset | v2 dashboard routes | `server/index.ts` |
| `server/routes/dispatches.ts` | 17555 | Active Core Asset | v2 dispatch routes | `server/index.ts` |
| `server/routes/invoices.ts` | 10123 | Active Core Asset | v2 invoice routes | `server/index.ts` |
| `server/routes/pod.ts` | 6325 | Active Core Asset | v2 POD routes | `server/index.ts` |
| `server/routes/purchaseOrders.ts` | 3244 | Active Core Asset | v2 PO routes | `server/index.ts` |
| `server/routes/transporters.ts` | 4591 | Active Core Asset | v2 transporter routes | `server/index.ts` |
| `server/services/ocr/OCRService.ts` | 3705 | Active Core Asset | Main OCR service orchestrator | `server/routes/api_v3.ts` |
| `server/services/ocr/AnthropicProvider.ts` | 19240 | Active Core Asset | Anthropic Claude Vision OCR provider | `server/services/ocr/OCRService.ts` |
| `server/services/ocr/OpenAIProvider.ts` | 18922 | Active Core Asset | OpenAI Vision OCR provider fallback | `server/services/ocr/OCRService.ts` |
| `server/services/ocr/pdf_to_images.py` | 2489 | Active Core Asset | PDF to image extraction utility script | `AnthropicProvider.ts, OpenAIProvider.ts` |
| `server/services/ocr/types.ts` | 1498 | Active Core Asset | OCR service TypeScript interfaces | `server/services/ocr/*` |
| `server/services/sap/SAPCache.ts` | 892 | Active Core Asset | SAP caching layer | `server/services/sap/SalesOrderAdapter.ts` |
| `server/services/sap/SAPClient.ts` | 2870 | Active Core Asset | SAP API HTTP client | `server/services/sap/SalesOrderAdapter.ts` |
| `server/services/sap/SalesOrderAdapter.ts` | 9214 | Active Core Asset | SAP Sales Order adapter service | `server/routes/api_v3.ts` |
| `src/main.tsx` | 341 | Active Core Asset | Vite React application entry | `index.html` |
| `src/App.tsx` | 10413 | Active Core Asset | Main React application router & layout component | `src/main.tsx` |
| `src/index.css` | 21523 | Active Core Asset | Global CSS styles | `src/main.tsx` |
| `src/styles/theme.css` | 7564 | Active Core Asset | Design system CSS variables | `src/index.css` |
| `src/lib/api_v3.ts` | 26071 | Active Core Asset | Frontend API v3 client | `All active React views` |
| `src/contexts/AuthContextV3.tsx` | 2278 | Active Core Asset | Frontend JWT authentication context | `src/App.tsx, views` |
| `src/contexts/ContractPoContext.tsx` | 2660 | Active Core Asset | Contract & PO selection context | `src/App.tsx` |
| `src/pages/LandingPage.tsx` | 4839 | Active Core Asset | Landing / entry page | `src/App.tsx` |
| `src/pages/LoginPage.tsx` | 19795 | Active Core Asset | Login page | `src/App.tsx` |
| `src/components/Sidebar.tsx` | 20209 | Active Core Asset | Portal navigation sidebar | `src/App.tsx` |
| `src/components/TopBar.tsx` | 28357 | Active Core Asset | Portal navigation header | `src/App.tsx` |
| `src/components/BottomNav.tsx` | 4175 | Active Core Asset | Mobile navigation bar | `src/App.tsx` |
| `src/components/Modal.tsx` | 3049 | Active Core Asset | Modal dialog component | `src/views/*` |
| `src/components/Button.tsx` | 1254 | Active Core Asset | Design system button component | `src/views/*` |
| `src/components/Card.tsx` | 2630 | Active Core Asset | Design system card component | `src/views/*` |
| `src/components/Table.tsx` | 4591 | Active Core Asset | Design system table component | `src/views/*` |
| `src/components/Tabs.tsx` | 2512 | Active Core Asset | Design system tabs component | `src/views/*` |
| `src/components/Toast.tsx` | 2672 | Active Core Asset | Toast notification component | `src/App.tsx` |
| `src/components/StatusBadge.tsx` | 4624 | Active Core Asset | Status badge component | `src/views/*` |
| `src/components/EmptyState.tsx` | 1742 | Active Core Asset | Empty state illustration component | `src/views/*` |
| `src/components/FileUploadBox.tsx` | 5802 | Active Core Asset | File upload box component | `src/views/DriverDashboard.tsx` |
| `src/components/branding/PodzoLogo.tsx` | 1381 | Active Core Asset | Podzo branding SVG/PNG logo component | `src/App.tsx, Sidebar, TopBar, LoginPage` |
| `src/components/KPISummaryBar.tsx` | 3450 | Active Core Asset | KPI Summary Bar component | `src/views/AdminDashboard.tsx, TransporterDashboard.tsx` |
| `src/views/AdminDashboard.tsx` | 51127 | Active Core Asset | Company Admin Control Tower View | `src/App.tsx` |
| `src/views/AdminApprovals.tsx` | 47753 | Active Core Asset | OCR POD Verification Desk View | `src/App.tsx` |
| `src/views/AdminInvoices.tsx` | 14557 | Active Core Asset | Invoice Processing & Posting View | `src/App.tsx` |
| `src/views/AdminSalesOrders.tsx` | 16484 | Active Core Asset | SAP Sales Orders View | `src/App.tsx` |
| `src/views/CustomerDashboard.tsx` | 42769 | Active Core Asset | Customer Receiving & Clearance View | `src/App.tsx` |
| `src/views/DriverDashboard.tsx` | 61588 | Active Core Asset | Driver Transport & POD Upload View | `src/App.tsx` |
| `src/views/SupervisorDashboard.tsx` | 61819 | Active Core Asset | Supervisor Gate & Weighbridge View | `src/App.tsx` |
| `src/views/StagingDashboard.tsx` | 12480 | Active Core Asset | Staging Area Pre-Clearance View | `src/App.tsx` |
| `src/views/TransporterDashboard.tsx` | 16904 | Active Core Asset | Transporter Operations Dashboard View | `src/App.tsx` |
| `src/views/TransporterPODs.tsx` | 26399 | Active Core Asset | Transporter POD Management View | `src/App.tsx` |
| `src/views/TransporterSalesOrders.tsx` | 36773 | Active Core Asset | Transporter Sales Orders View | `src/App.tsx` |
| `src/views/ComponentGallery.tsx` | 10534 | Active Core Asset | Design System Component Gallery View | `src/App.tsx` |
| `src/types/domain.ts` | 12640 | Active Core Asset | Domain entity TypeScript types | `src/views/*` |
| `src/utils/format.ts` | 1022 | Active Core Asset | Currency and date formatting utility | `src/views/*` |
| `src/components/PageHeader.tsx` | 1529 | Active Core Asset | Shared page header component with breadcrumbs and actions | `AdminApprovals, AdminDashboard, AdminSalesOrders, StagingDashboard, TransporterDashboard, TransporterPODs, TransporterSalesOrders` |

---

## 4. NEEDS REVIEW List (Uncertain Items)

These items have existing references or specialized integration value and will **NOT** be deleted without your explicit confirmation.

| Path | Size (Bytes) | Current References | Reason for Review & Recommendation |
| :--- | :--- | :--- | :--- |
| `src/context/DemoContext.tsx` | 24813 | `src/App.tsx, src/components/TopBar.tsx` | Legacy v1 Demo Context. Contains notification state used by TopBar.tsx. Should be refactored into a lightweight NotificationContext or kept. |
| `src/data/mockData.ts` | 34099 | `src/context/DemoContext.tsx` | Mock data constants imported by DemoContext.tsx. If DemoContext is retained, this is required; if DemoContext is refactored, this can be deleted. |
| `src/services/ISAPAdapter.ts` | 4280 | `src/context/DemoContext.tsx` | SAP Adapter interface imported by DemoContext.tsx and S21SAPAdapter.ts. |
| `src/services/MockSAPAdapter.ts` | 7671 | `src/services/index.ts` | Mock SAP Adapter implementation. |
| `src/services/S21SAPAdapter.ts` | 11998 | `src/services/index.ts` | S21 SAP Adapter implementation. |
| `src/services/index.ts` | 880 | `src/context/DemoContext.tsx` | SAP Adapter factory module. |
| `salesorderinvoice/sales order 2322 po.png` | 170982 | `server/routes/api_v3.ts:120` | Static invoice PNG seeded in database_v3 for consignment #4. |
| `salesorderinvoice/sales order 2318 po.pdf` | 177122 | `Demonstration asset` | Sample sales order invoice PDF. |
| `salesorderinvoice/sales order 2318 po.png` | 150137 | `Demonstration asset` | Sample sales order invoice PNG. |
| `salesorderinvoice/sales order 2320 po.pdf` | 195364 | `Demonstration asset` | Sample sales order invoice PDF. |
| `salesorderinvoice/sales order 2320 po.png` | 169741 | `Demonstration asset` | Sample sales order invoice PNG. |
| `salesorderinvoice/sales order 2321 po.pdf` | 192533 | `Demonstration asset` | Sample sales order invoice PDF. |
| `salesorderinvoice/sales order 2321 po.png` | 163696 | `Demonstration asset` | Sample sales order invoice PNG. |
| `salesorderinvoice/sales order 2322 po.pdf` | 194829 | `Demonstration asset` | Sample sales order invoice PDF. |
| `salesorderinvoice/README.md` | 33 | `Demonstration asset` | Sample sales order invoice README. |
| `joule/debug-login-2026-10-05T18-50-49.703Z.json` | 2494 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo.da.sapdas.yaml` | 103 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/capability.sapdas.yaml` | 230 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/functions/create_assignment.yaml` | 1041 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/functions/distribute_po.yaml` | 791 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/functions/get_assignments.yaml` | 715 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/functions/get_contracts.yaml` | 694 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/functions/get_dashboard.yaml` | 697 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/functions/get_drivers.yaml` | 486 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/functions/get_invoices.yaml` | 490 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/functions/get_purchase_orders.yaml` | 586 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/functions/get_review_queue.yaml` | 523 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/functions/get_single_po.yaml` | 721 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/functions/get_transporters.yaml` | 505 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/functions/get_vehicles.yaml` | 489 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/functions/post_miro.yaml` | 670 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/functions/resolve_review_queue.yaml` | 766 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/functions/submit_invoice.yaml` | 851 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/scenarios/ca_approve_exception.yaml` | 478 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/scenarios/ca_dashboard.yaml` | 602 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/scenarios/ca_distribute_po.yaml` | 599 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/scenarios/ca_post_miro.yaml` | 533 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/scenarios/ca_review_queue.yaml` | 422 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/scenarios/ca_view_contracts.yaml` | 520 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/scenarios/ca_view_invoices.yaml` | 356 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/scenarios/cr_incoming.yaml` | 360 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/scenarios/cr_pod_summary.yaml` | 448 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/scenarios/cr_weight_status.yaml` | 585 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/scenarios/guard.yaml` | 329 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/scenarios/ta_assign_driver.yaml` | 754 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/scenarios/ta_submit_invoice.yaml` | 612 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/podzo_capability/scenarios/ta_view_pos.yaml` | 614 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |
| `joule/sap_digital_assistant.da.sapdas.yaml` | 179 | `SAP Joule Studio integration specification` | SAP Joule Digital Assistant capability descriptor / scenario YAML file for SAP BTP Studio. |

---

## 5. Dependencies to Remove & Reorganize

### Unused / Test-Only Dependencies to Remove from `dependencies`:
- **`playwright`** (`^1.61.1`): Test-only framework, not required in application production runtime.
- **`tesseract.js`** (`^7.0.0`): Deprecated OCR engine. The active OCR orchestrator in `server/services/ocr/OCRService.ts` uses Anthropic Claude Vision API with OpenAI Vision fallback.

### Type Packages to Move to `devDependencies`:
- `@types/bcryptjs`
- `@types/better-sqlite3`
- `@types/cors`
- `@types/express`
- `@types/jsonwebtoken`
- `@types/multer`

---

## 6. .gitignore Additions

To permanently prevent test runs, caches, build dumps, and temporary artifacts from polluting the repository:

```gitignore
# ============================================================
# Repository Cleanup Enforcements - Added in Phase 3
# ============================================================

# Playwright & QA test artifacts
test-results/
playwright-report/
blob-report/
playwright/.cache/
.auth/

# Code coverage & test caches
coverage/
.nyc_output/
*.lcov

# Build caches & incremental build metadata
.tmp/
*.tsbuildinfo

# Python bytecode & virtual environments
__pycache__/
*.py[cod]
*$py.class
.venv/
venv/

# Scratch & temporary development folders
scratch/
tmp/
temp/
old/
backup/
archive/

# Temporary generated presentation & document exports
*.docx
*.drawio
*.bak
*.swp

# Runtime file upload directories (preserve directory with .gitkeep)
uploads/*
!uploads/.gitkeep
public/uploads/biltys/*
!public/uploads/biltys/.gitkeep
public/uploads/contracts/*
!public/uploads/contracts/.gitkeep
public/uploads/invoices/*
!public/uploads/invoices/.gitkeep
public/uploads/pods/*
!public/uploads/pods/.gitkeep

# Local environment and secret files
.env
.env.local
.env.*.local
```

---

## 7. Phase 3 Execution Sequence (Upon Approval)

Once approved, execution proceeds strictly in category order:
1. **Category A (Tests & QA)** -> Commit: `chore(cleanup): remove test and QA artifacts` -> Verify install & build.
2. **Category B (Docs)** -> Commit: `chore(cleanup): remove generated and obsolete documentation` -> Verify build.
3. **Category C (Media)** -> Commit: `chore(cleanup): remove unreferenced media and duplicate PDFs` -> Verify build.
4. **Category D (Duplicates)** -> Commit: `chore(cleanup): remove duplicate directories and diagram iterations` -> Verify build.
5. **Category E (Dead Code)** -> Commit: `chore(cleanup): remove dead components, unused views, and adhoc scripts` -> Clean unused imports in `App.tsx` -> Verify build & lint.
6. **Category G (Junk)** -> Commit: `chore(cleanup): remove junk folders, bytecode cache, and presentation dumps` -> Verify build.
7. **Category H (Data Dumps)** -> Commit: `chore(cleanup): remove committed database files and mock data dumps` -> Verify build & server start.
8. **Dependencies & .gitignore** -> Uninstall `playwright` and `tesseract.js`, reorganize `@types/*`, update `package.json`, update `.gitignore` -> Run `npm install` -> Verify fresh build and server boot.

---
**Awaiting approval. No files have been deleted.**
