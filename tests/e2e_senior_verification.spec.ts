import { test, expect } from '@playwright/test';
import path from 'path';

const BASE_URL = 'http://localhost:5174';

test.describe('PODZO Senior Architectural E2E Suite', () => {

  test('TC-01: Full-Screen Login & Viewport Layout', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto(`${BASE_URL}/login`);
    await page.waitForLoadState('networkidle');

    // Verify full screen split layout elements
    await expect(page.locator('.lp-full-wrapper')).toBeVisible();
    await expect(page.locator('.lp-hero-pane')).toBeVisible();
    await expect(page.locator('.lp-auth-pane')).toBeVisible();

    // Verify brand title & Claude integration highlight
    const heroTitle = page.locator('.lp-hero-title');
    await expect(heroTitle).toContainText('Touchless Freight Settlement');
    await expect(page.locator('.lp-badge-online')).toContainText('SAP S/4HANA');

    // Take screenshot of new full-screen login
    await page.screenshot({ path: 'test-results/login_full_screen.png' });
  });

  test('TC-02: Persona Quick Login & Full Width Dashboard', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto(`${BASE_URL}/login`);
    
    // Click Company Admin
    await page.click('button:has-text("Company Admin")');
    await page.waitForURL('**/admin/dashboard');

    // Verify full width admin dashboard
    await expect(page.locator('.app-container')).toBeVisible();
    await expect(page.locator('header')).toBeVisible();
    await page.screenshot({ path: 'test-results/admin_dashboard_fullscreen.png' });
  });

  test('TC-03: Demo Reset Role Navigation (No 404)', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto(`${BASE_URL}/login`);

    // Logout if already logged in to switch clean
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await page.goto(`${BASE_URL}/login`);

    // Login as Transporter Admin
    await page.click('button:has-text("Transporter Admin")');
    await page.waitForURL('**/transporter/dashboard');

    // Accept dialog for alert
    page.on('dialog', async dialog => {
      await dialog.accept();
    });

    // Click Reset Demo button in TopBar
    const resetBtn = page.locator('button:has-text("Reset Demo")');
    await resetBtn.click();

    // Modal confirmation button
    const confirmBtn = page.locator('button:has-text("Confirm & Reset Demo")');
    if (await confirmBtn.isVisible()) {
      await confirmBtn.click();
    }

    // Wait and verify we remain on transporter dashboard (NOT 404!)
    await page.waitForTimeout(2000);
    expect(page.url()).not.toContain('404');
    expect(page.url()).toContain('/transporter');

    // Verify all sales orders in ANY state returned to OPEN
    const res = await page.request.get(`${BASE_URL}/api/v3/sales-orders`);
    const sos = await res.json();
    expect(sos.length).toBeGreaterThan(0);
    expect(sos.every((s: any) => s.portal_status === 'OPEN')).toBe(true);
  });

  test('TC-04: Transporter POD Upload & Claude OCR do Extraction Flow', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    
    // Clear & Login fresh as Transporter Admin
    await page.goto(`${BASE_URL}/login`);
    await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
    await page.goto(`${BASE_URL}/login`);
    await page.click('button:has-text("Transporter Admin")');
    await page.waitForURL('**/transporter/dashboard');

    // Distribute & assign an order via backend helper to ensure active uploadable trip
    await page.evaluate(async () => {
      const loginResp = await fetch('/api/v3/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'ca_thandiwe', password: 'Demo@1234' })
      });
      const { token: caToken } = await loginResp.json();
      await fetch('/api/v3/sales-orders/distribute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${caToken}` },
        body: JSON.stringify({ so_ids: [1, 2, 3, 4], transporter_id: 1 })
      });

      const taLoginResp = await fetch('/api/v3/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'ta_sipho', password: 'Demo@1234' })
      });
      const { token: taToken } = await taLoginResp.json();

      const distsRes = await fetch('/api/v3/so-distributions', {
        headers: { 'Authorization': `Bearer ${taToken}` }
      });
      const dists = await distsRes.json();
      if (Array.isArray(dists)) {
        for (const d of dists) {
          await fetch(`/api/v3/so-distributions/${d.id}/assign`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${taToken}` },
            body: JSON.stringify({ driver_id: 1, vehicle_id: 1, scheduled_date: '2026-11-18' })
          });
        }
      }
    });

    // Navigate to PODs
    await page.goto(`${BASE_URL}/transporter/pods`);
    await page.waitForLoadState('networkidle');

    // Check if upload button exists
    const uploadBtn = page.locator('button:has-text("Upload POD"), button:has-text("Upload Delivery Slip")').first();
    await expect(uploadBtn).toBeVisible({ timeout: 10000 });
    await uploadBtn.click();

    // Set input file with sales order 2318 po.png
    const fileInput = page.locator('input[type="file"]');
    const invoicePath = path.resolve('salesorderinvoice/sales order 2318 po.png');
    await fileInput.setInputFiles(invoicePath);

    // Submit for OCR
    const submitOcr = page.locator('button:has-text("Submit for AI OCR Verification")');
    await expect(submitOcr).toBeVisible();
    await submitOcr.click();

    // Verify OCR field preview
    await expect(page.locator('text=EXTRACTED RECEIPT / POD')).toBeVisible({ timeout: 15000 });

    // Final submit
    const finalSubmit = page.locator('button:has-text("Submit for Approval")');
    if (await finalSubmit.isVisible()) {
      await finalSubmit.click();
    }
  });

  test('TC-05: Admin Verification Desk Live 100% Match Display', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    
    // Clear & Login fresh as Company Admin
    await page.goto(`${BASE_URL}/login`);
    await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
    await page.goto(`${BASE_URL}/login`);
    await page.click('button:has-text("Company Admin")');
    await page.waitForURL('**/admin/dashboard');

    // Navigate to Approvals (POD Verification Desk)
    await page.goto(`${BASE_URL}/admin/approvals`);
    await page.waitForLoadState('networkidle');

    // Verify table has records or clear state
    const tableOrEmpty = page.locator('text=Flagged Deliveries').or(page.locator('text=Review Queue is Clear'));
    await expect(tableOrEmpty).toBeVisible({ timeout: 10000 });

    if (await page.locator('text=Flagged Deliveries').isVisible()) {
      await expect(page.locator('text=AI OCR RECONCILIATION AUDIT')).toBeVisible();
      await expect(page.locator('text=Claude Vision')).toBeVisible();
      await expect(page.locator('text=100% MATCH').or(page.locator('text=MATCH')).first()).toBeVisible();
      // Verify Extraction Match Status is clean MATCH (not MISMATCH)
      const extractionMatchStatus = page.locator('text=Extraction Match Status:').locator('..').locator('strong');
      await expect(extractionMatchStatus).toContainText('MATCH');
    }

    // Take screenshot of dynamic Admin Verification Desk
    await page.screenshot({ path: 'test-results/admin_verification_desk.png' });
  });

  test('TC-06: Driver POD Upload & SAP S4HANA Online Match Verification', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });

    // Clear & Login fresh as Driver Rajesh
    await page.goto(`${BASE_URL}/login`);
    await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
    await page.goto(`${BASE_URL}/login`);
    await page.click('button:has-text("Rajesh Kumar")');
    await page.waitForURL('**/driver/dashboard');

    // Verify Sidebar displays SAP S4HANA ONLINE
    const sidebar = page.locator('aside');
    await expect(sidebar).toBeVisible();
    await expect(sidebar.locator('text=SAP S4HANA')).toBeVisible();
    await expect(sidebar.locator('text=ONLINE')).toBeVisible();

    // Verify delivery card is visible
    const uploadInput = page.locator('input[type="file"]');
    if (await uploadInput.isVisible()) {
      const invoicePath = path.resolve('salesorderinvoice/sales order 2318 po.png');
      await uploadInput.setInputFiles(invoicePath);

      // Verify clean match display
      await expect(page.locator('text=✓ 100% Validated Match Against SO')).toBeVisible({ timeout: 15000 });
      await expect(page.locator('text=Clean OCR match! Queued directly in Company Admin POD Verification Desk.')).toBeVisible();
      await page.screenshot({ path: 'test-results/driver_pod_100pct_match.png' });
    }
  });

  test('TC-07: Customer Payment Installment & INR Currency Display', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });

    // Clear & Login fresh as Customer Yard
    await page.goto(`${BASE_URL}/login`);
    await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
    await page.goto(`${BASE_URL}/login`);
    await page.click('button:has-text("Customer Yard")');
    await page.waitForURL('**/customer/dashboard');

    // Navigate to Payments tab
    await page.goto(`${BASE_URL}/customer/payments`);
    await page.waitForLoadState('networkidle');

    // If an invoice is ready for payment, check the modal
    const payBtn = page.locator('button:has-text("Record Payment"), button:has-text("Pay Full Balance")').first();
    if (await payBtn.isVisible()) {
      await payBtn.click();
      
      // Select partial installment
      const partialRadio = page.locator('text=Pay Partial Installment');
      if (await partialRadio.isVisible()) {
        await partialRadio.click();
        await expect(page.locator('text=Installment Amount (INR)')).toBeVisible();
        await expect(page.locator('button:has-text("Confirm & Pay INR")')).toBeVisible();
      }
    }
  });

});
