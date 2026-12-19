import { expect, Page, test } from '@playwright/test';

function trackBrowserErrors(page: Page) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });
  return { consoleErrors, pageErrors };
}

test.describe('FeePing End-to-End Verification', () => {
  test('1. Landing page renders and hero interactive UPI widget updates live', async ({ page }) => {
    const { consoleErrors, pageErrors } = trackBrowserErrors(page);
    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: /Collect monthly fees on WhatsApp & UPI/i })
    ).toBeVisible();

    const qrImg = page.locator('img[alt^="UPI QR Code"]').first();
    await expect(qrImg).toHaveAttribute('src', /^data:image\/png;base64,/);
    const initialSrc = await qrImg.getAttribute('src');

    await page.locator('#hero-amount').fill('2500');
    await expect(page.getByTestId('hero-amount-display')).toHaveText('₹2,500');
    await expect(page.locator('pre')).toContainText('₹2,500');
    await expect(qrImg).not.toHaveAttribute('src', initialSrc || '');

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('2. /app full CRUD, persistence, mark paid, PDF receipt, QR slip & WhatsApp languages', async ({
    page,
  }) => {
    const { consoleErrors, pageErrors } = trackBrowserErrors(page);
    await page.goto('/app');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    // Add a new member
    await page.getByTestId('add-member-btn').click();
    await page.locator('#m-name').fill('Vikram Solanki');
    await page.locator('#m-phone').fill('9876501234');
    await page.locator('#m-unit').fill('Room 309');
    await page.locator('#m-fee').fill('8000');
    await page.locator('#m-due').fill('5');
    await page.getByRole('button', { name: 'Add Member' }).last().click();

    const card = page.getByTestId('member-card-Vikram Solanki');
    await expect(card).toBeVisible();

    // Persistence check across reload
    await page.reload();
    await expect(page.getByTestId('member-card-Vikram Solanki')).toBeVisible();

    // Edit member
    await page.getByRole('button', { name: 'Edit Vikram Solanki' }).click();
    await page.locator('#m-fee').fill('8500');
    await page.getByRole('button', { name: 'Save Changes' }).click();
    await expect(page.getByTestId('member-card-Vikram Solanki')).toContainText('₹8,500');

    // QR Slip modal
    await page.getByTestId('member-card-Vikram Solanki').getByRole('button', { name: 'QR Slip' }).click();
    const slipModal = page.getByRole('dialog', { name: 'Dynamic UPI Payment Slip' });
    await expect(slipModal).toBeVisible();
    await expect(slipModal.locator('img[alt^="UPI QR Code"]')).toHaveAttribute(
      'src',
      /^data:image\/png;base64,/
    );
    await expect(slipModal.getByRole('link', { name: /Open \/pay Slip/i })).toHaveAttribute(
      'href',
      /\/pay\/\?d=/
    );
    const generatedPayHref = await slipModal
      .getByRole('link', { name: /Open \/pay Slip/i })
      .getAttribute('href');
    expect(generatedPayHref).not.toContain('&');
    await slipModal.locator('button').first().click();

    // WhatsApp Reminder modal with English / Hinglish / Hindi toggle
    await page
      .getByTestId('member-card-Vikram Solanki')
      .getByRole('button', { name: 'WhatsApp' })
      .click();
    const waModal = page.getByRole('dialog', { name: 'Send WhatsApp Reminder' });
    await expect(waModal).toBeVisible();
    await expect(waModal.getByTestId('open-whatsapp-link')).toHaveAttribute(
      'href',
      /^https:\/\/wa\.me\/919876501234\?text=/
    );
    await waModal.getByRole('button', { name: 'हिन्दी' }).click();
    await expect(waModal.locator('#wa-message-box')).toHaveValue(/नमस्ते Vikram Solanki जी/);
    await waModal.getByRole('button', { name: 'English' }).click();
    await expect(waModal.locator('#wa-message-box')).toHaveValue(/₹8,500/);
    await waModal.getByRole('button', { name: 'Close reminder modal' }).click();

    // Mark Paid + Receipt modal
    await page
      .getByTestId('member-card-Vikram Solanki')
      .getByRole('button', { name: 'Mark Paid' })
      .click();
    const payModal = page.getByRole('dialog', { name: 'Record Payment' });
    await payModal.locator('#pay-utr').fill('435299887766');
    await payModal.getByRole('button', { name: /Confirm & Generate Receipt/i }).click();

    const receiptModal = page.getByRole('dialog', { name: 'Fee Receipt' });
    await expect(receiptModal).toBeVisible();
    await expect(receiptModal).toContainText('FP-');
    await expect(receiptModal).toContainText('₹8,500');
    await expect(receiptModal).toContainText('435299887766');
    await receiptModal.getByRole('button', { name: 'Close', exact: true }).click();

    // Search & filter
    await page.getByPlaceholder('Search name, room, or phone...').fill('Vikram');
    await expect(page.getByTestId('member-card-Vikram Solanki')).toBeVisible();
    await page.getByRole('button', { name: /^Paid \(/ }).click();
    await expect(page.getByTestId('member-card-Vikram Solanki')).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('3. Personalized demo URL hydrates business name and vertical (both ?demo= and legacy ?biz=)', async ({
    page,
  }) => {
    const { consoleErrors, pageErrors } = trackBrowserErrors(page);
    await page.goto('/app?demo=library~Reading%20Hall%20%28The%20Self%20Study%20Centre%29');

    await expect(
      page.getByRole('heading', { name: 'Reading Hall (The Self Study Centre)' })
    ).toBeVisible();
    await expect(page.getByText('Seat 07 (Full Day)')).toBeVisible();

    await page.goto('/app?biz=Apex+Study+Library&type=library');
    await expect(page.getByRole('heading', { name: 'Apex Study Library' })).toBeVisible();
    await expect(page.getByText('Live Preview for Apex Study Library')).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('4. Growth Kit generates Pro key and unlocks Pro + 11th member in /app', async ({ page }) => {
    const { consoleErrors, pageErrors } = trackBrowserErrors(page);
    await page.goto('/growth-kit');

    await page.getByTestId('pro-seed-input').fill('9988776655');
    await page.getByTestId('generate-pro-key-btn').click();
    const proKey = (await page.getByTestId('generated-pro-key').innerText()).trim();
    expect(proKey).toMatch(/^FP-PRO-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/);

    // Go to /app and import 10 members via CSV, then unlock Pro and add 11th
    await page.goto('/app');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await page.getByRole('button', { name: /Import \/ Backup/i }).click();
    const rows = Array.from({ length: 6 }, (_, i) => `User${i + 1},987654321${i},Seat ${i + 1},1200,5`);
    await page.getByPlaceholder(/Name,Phone,Room\/Seat/).fill(`Name,Phone,Room/Seat,FeeINR,DueDay\n${rows.join('\n')}`);
    await page.getByRole('button', { name: 'Import Rows' }).click();
    await expect(page.getByText('Added 6 members.')).toBeVisible();

    // Now we have 4 demo + 6 imported = 10 members -> adding 11th triggers ProUpgradeModal
    await page.getByTestId('add-member-btn').click();
    const upgradeDialog = page.getByRole('dialog', { name: 'Upgrade to FeePing Pro' });
    await expect(upgradeDialog).toBeVisible();

    await upgradeDialog.locator('#pro-key-input').fill(proKey);
    await upgradeDialog.getByRole('button', { name: 'Unlock Pro Forever' }).click();
    await expect(page.getByTestId('pro-badge')).toBeVisible();

    // 11th member now opens Add Member modal cleanly
    await page.getByTestId('add-member-btn').click();
    await expect(page.getByRole('dialog', { name: 'Add Member' })).toBeVisible();
    await page.locator('#m-name').fill('Eleventh Member');
    await page.locator('#m-phone').fill('9911002233');
    await page.locator('#m-unit').fill('Seat 99');
    await page.locator('#m-fee').fill('1500');
    await page.getByRole('button', { name: 'Add Member' }).last().click();
    await expect(page.getByTestId('member-card-Eleventh Member')).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('5. Settings persistence & Next Month rollover work cleanly', async ({ page }) => {
    const { consoleErrors, pageErrors } = trackBrowserErrors(page);
    await page.goto('/app');
    const beforeMonth = await page.getByTestId('billing-month-label').innerText();

    await page.getByRole('button', { name: 'Next Month' }).click();
    const afterMonth = await page.getByTestId('billing-month-label').innerText();
    expect(afterMonth).not.toBe(beforeMonth);

    await page.getByRole('button', { name: 'Business Settings' }).click();
    await page.locator('#set-biz-name').fill('Gyan Boys Hostel');
    await page.locator('#set-upi').fill('gyan.hostel@ybl');
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Gyan Boys Hostel' })).toBeVisible();
    await expect(page.getByText('(gyan.hostel@ybl)')).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('6. /pay slip renders locked ₹ amount, QR code & fallback for invalid links', async ({ page }) => {
    const { consoleErrors, pageErrors } = trackBrowserErrors(page);

    await page.goto(
      '/pay?pa=apex@okicici&pn=Apex+Library&am=1500&mn=Rohan+Sharma&u=Seat+12&mo=Dec+2026&ph=9876543210'
    );
    await expect(page.getByTestId('payslip-amount')).toHaveText('₹1,500');
    await expect(page.locator('img[alt^="UPI QR Code"]')).toHaveAttribute(
      'src',
      /^data:image\/png;base64,/
    );
    await expect(page.getByTestId('payslip-upi-button')).toHaveAttribute(
      'href',
      /^upi:\/\/pay\?pa=apex%40okicici/
    );
    await expect(page.getByTestId('payslip-wa-button')).toHaveAttribute(
      'href',
      /^https:\/\/wa\.me\/919876543210/
    );

    // Invalid / empty params fallback
    await page.goto('/pay');
    await expect(page.getByRole('heading', { name: 'Payment Slip Unavailable' })).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('7. All 4 SEO vertical pages load with HTTP 200 and tailored headings', async ({ page }) => {
    const { consoleErrors, pageErrors } = trackBrowserErrors(page);
    const routes = [
      { path: '/for/pg-hostel', heading: /PG & Hostel rent/i },
      { path: '/for/reading-library', heading: /Reading Libraries/i },
      { path: '/for/gym-fitness', heading: /gym renewals/i },
      { path: '/for/coaching-tuition', heading: /WhatsApp fee reminders/i },
    ];

    for (const r of routes) {
      const res = await page.goto(r.path);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(r.heading);
    }

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('8. Strict bounding-box layout audit passes on Desktop 1280, Wide 1440, and Mobile 390', async ({
    page,
  }) => {
    const { consoleErrors, pageErrors } = trackBrowserErrors(page);
    const viewports = [
      { width: 1280, height: 800, label: 'Desktop 1280' },
      { width: 1440, height: 900, label: 'Wide 1440' },
      { width: 390, height: 844, label: 'Mobile 390' },
    ];
    const routes = [
      '/',
      '/app',
      '/pay?pa=apex@okicici&pn=Apex+Library&am=1500&mn=Rohan',
      '/growth-kit',
      '/for/pg-hostel',
    ];

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of routes) {
        await page.goto(route);
        await page.waitForTimeout(100);

        const scrollOverflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > window.innerWidth + 1;
        });
        expect(scrollOverflow, `Scroll overflow on ${route} at ${vp.label}`).toBe(false);

        const offenders = await page.evaluate(() => {
          const vw = window.innerWidth;
          const issues: string[] = [];
          const nodes = document.querySelectorAll(
            'main section, main article, main input, main pre, main textarea, main button, main a, main div'
          );
          for (const el of nodes) {
            const style = window.getComputedStyle(el);
            if (style.display === 'none' || style.visibility === 'hidden') continue;
            // Skip elements inside an intentional horizontal scroll container
            let parent: HTMLElement | null = el.parentElement;
            let insideHScroll = false;
            while (parent && parent !== document.body) {
              const pStyle = window.getComputedStyle(parent);
              if (pStyle.overflowX === 'auto' || pStyle.overflowX === 'scroll') {
                insideHScroll = true;
                break;
              }
              parent = parent.parentElement;
            }
            if (insideHScroll) continue;

            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) continue;
            if (rect.right > vw + 2) {
              issues.push(
                `${el.tagName}.${String(el.className).slice(0, 40)} right=${Math.round(rect.right)} vw=${vw} text="${(el.textContent || '').trim().slice(0, 30)}"`
              );
            }
          }
          return issues.slice(0, 5);
        });
        expect(offenders, `Elements clipped past viewport on ${route} at ${vp.label}`).toEqual([]);
      }
    }

    // Explicit HeroInteractiveWidget card & WhatsApp <pre> check at 1280x800
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    const preBox = await page.locator('pre').first().boundingBox();
    expect(preBox).not.toBeNull();
    expect((preBox!.x + preBox!.width), 'Hero WhatsApp <pre> exceeds 1280px').toBeLessThanOrEqual(1280);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('9. Growth Kit 15-city launcher and Bulk Outreach Queue load, send link & sent toggle persist', async ({
    page,
  }) => {
    const { consoleErrors, pageErrors } = trackBrowserErrors(page);
    await page.goto('/growth-kit');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    // 15-city launcher has Google Maps links
    await expect(page.getByRole('link', { name: 'Kota' })).toHaveAttribute(
      'href',
      /^https:\/\/www\.google\.com\/maps\/search\//
    );

    // Load 2 outreach rows
    await page
      .getByTestId('outreach-csv-input')
      .fill('Kota Library, 9057414127, Kota, library\nShree Sai PG, 9876543210, Pune, pg');
    await page.getByTestId('load-queue-btn').click();

    await expect(page.getByTestId('outreach-progress')).toHaveText('0 / 2 sent');
    await expect(page.getByTestId('outreach-wa-9057414127')).toHaveAttribute(
      'href',
      /^https:\/\/wa\.me\/919057414127\?text=/
    );
    const waHref = await page.getByTestId('outreach-wa-9057414127').getAttribute('href');
    expect(waHref).not.toContain('%26');
    expect(waHref).not.toContain('(');
    expect(waHref).not.toContain(')');

    // Toggle sent and verify persistence after reload
    await page.getByTestId('outreach-toggle-9057414127').click();
    await expect(page.getByTestId('outreach-progress')).toHaveText('1 / 2 sent');

    await page.reload();
    await expect(page.getByTestId('outreach-progress')).toHaveText('1 / 2 sent');

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
