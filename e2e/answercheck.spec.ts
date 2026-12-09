import { expect, test, type Page } from '@playwright/test';

async function assertLayoutAndHealth(page: Page, consoleErrors: string[], label: string) {
  const metrics = await page.evaluate(() => {
    const doc = document.documentElement;
    const bodyText = document.body.innerText || '';
    return {
      scrollWidth: doc.scrollWidth,
      innerWidth: window.innerWidth,
      hasReplacementChar: bodyText.includes('\uFFFD'),
    };
  });
  expect(
    metrics.scrollWidth,
    `Horizontal overflow detected on [${label}]: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`
  ).toBeLessThanOrEqual(metrics.innerWidth + 1);
  expect(metrics.hasReplacementChar, `Corrupted UTF-8 detected on [${label}]`).toBe(false);
  expect(consoleErrors, `Console/Page errors on [${label}]`).toEqual([]);
}

test.describe('AnswerCheck Full-Stack E2E & Multi-Viewport Responsive Gate', () => {
  test('completes full Student + Official Catalog + Split-Screen + Double-Tap + 118-Element Helpers + Report -> Admin flow cleanly', async ({
    page,
    request,
  }, testInfo) => {
    const runTag = `${testInfo.project.name}-${Date.now()}`;
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    // 1. Setup via real Admin API: login, seed official catalog, mint 1 unlimited test key
    const pwCandidates = [
      process.env.ADMIN_BOOTSTRAP_PASSWORD,
      'admin1234',
      'muaxzinn180407',
      'AC-020F7C31-2026',
    ].filter(Boolean) as string[];
    let adminPw = pwCandidates[0];
    let loginRes = await request.post('/api/admin/login', { data: { password: adminPw } });
    for (const candidate of pwCandidates.slice(1)) {
      if (loginRes.ok()) break;
      adminPw = candidate;
      loginRes = await request.post('/api/admin/login', { data: { password: adminPw } });
    }
    expect(loginRes.ok()).toBe(true);

    const seedRes = await request.post('/api/admin/catalog/seed');
    expect(seedRes.ok()).toBe(true);

    const keyRes = await request.post('/api/admin/keys', {
      data: {
        prefix: 'E2E',
        label: `Playwright-${testInfo.project.name}`,
        mode: 'unlimited',
        tier: 'pro',
        expiryMode: 'lifetime',
        count: 1,
      },
    });
    expect(keyRes.ok()).toBe(true);
    const keyJson = await keyRes.json();
    const plainCode: string = keyJson.created[0].plainCode;
    const keyId: string = keyJson.created[0].record.id;

    try {
      // 2. Open Student App & Activate with real Access Key
      await page.goto('/');
      await expect(page.getByLabel('รหัสการเข้าใช้งาน')).toBeVisible();
      await expect(page.locator('a[href="/admin"]')).toHaveCount(0);
      await assertLayoutAndHealth(page, consoleErrors, 'LockScreen');

      await page.getByLabel('รหัสการเข้าใช้งาน').fill(plainCode);
      await page.getByRole('button', { name: /เข้าใช้งาน/ }).click();

      // Home screen loads — verify ZERO /admin link leak & Free Universal OMR Hub works!
      await expect(page.getByRole('heading', { name: 'AnswerCheck' })).toBeVisible();
      await expect(page.locator('a[href="/admin"]')).toHaveCount(0);
      await expect(page.getByText('แจกกระดาษคำตอบส่วนกลาง ฟรี')).toBeVisible();
      await page.getByRole('button', { name: /กระดาษคำตอบกลาง 30 ข้อ/ }).click();
      const printDialog = page.getByRole('dialog', { name: 'ปริ้นกระดาษคำตอบ OMR' });
      await expect(printDialog).toBeVisible();
      await printDialog.getByRole('button', { name: /A4 พับครึ่ง 2 ชุด/ }).click();
      await assertLayoutAndHealth(page, consoleErrors, 'UniversalOmrPrintModal');
      await printDialog.getByRole('button', { name: 'ปิดหน้าต่างปริ้น' }).click();
      await assertLayoutAndHealth(page, consoleErrors, 'Home');

      // 3. Navigate to Official Catalog ("หนังสือ" on mobile dock / "คลังหนังสือกลาง" on tablet sidebar)
      const isMobile = testInfo.project.name === 'mobile-portrait';
      if (isMobile) {
        await page.getByRole('button', { name: 'หนังสือ', exact: true }).click();
      } else {
        await page.getByRole('button', { name: 'คลังหนังสือกลาง', exact: true }).click();
      }
      await expect(page.getByText('ตัวกลางลิงก์ข้อสอบจริงทางการ')).toBeVisible();
      await assertLayoutAndHealth(page, consoleErrors, 'OfficialCatalog');

      // Sync TCAS69 Science-Math Official Exam Book (contains verified official answer keys!)
      const sciCard = page
        .locator('div.rounded-xl')
        .filter({ hasText: 'สายวิทย์-คณิต' })
        .first();
      await sciCard.getByRole('button', { name: /เพิ่มเข้าคลัง|เปิดทำข้อสอบ/ }).click();

      // Open Library -> TCAS69 book -> Chapter 1 (Math 1)
      await expect(page.getByText('รหัส 61 คณิตศาสตร์ประยุกต์ 1')).toBeVisible();
      await assertLayoutAndHealth(page, consoleErrors, 'LibraryBookChapters');
      await page.getByRole('button', { name: 'เปิดกระดาษ' }).first().click();

      // 4. Workspace Tab 1: Answer Q1 (correct=3), Q2 (wrong=2), Rapid Double-Tap Q1 choice 4 to eliminate!
      const q1Row = page.locator('#q-row-1');
      await expect(q1Row).toBeVisible();
      await assertLayoutAndHealth(page, consoleErrors, 'WorkspaceTab1');

      await q1Row.getByRole('button', { name: '3', exact: true }).click();
      await expect(q1Row.getByRole('button', { name: '3', exact: true })).toHaveAttribute(
        'aria-pressed',
        'true'
      );

      // Rapid double-tap on choice 4 -> eliminates 4 while keeping 3 selected!
      const q1Choice4 = q1Row.getByRole('button', { name: '4', exact: true });
      await q1Choice4.click();
      await q1Choice4.click();
      await expect(q1Choice4).toHaveClass(/line-through/);
      await expect(q1Row.getByRole('button', { name: '3', exact: true })).toHaveAttribute(
        'aria-pressed',
        'true'
      );

      // Answer Q2 with wrong choice 2 (official key is 1)
      await page.locator('#q-row-2').getByRole('button', { name: '2', exact: true }).click();

      // 5. Open Hybrid Split-Screen & Attach Google Drive link
      await page.getByRole('button', { name: /เปิดโจทย์/ }).first().click();
      await page.getByRole('button', { name: /วางลิงก์ Drive/ }).click();
      await page
        .getByPlaceholder(/drive\.google\.com/)
        .fill('https://drive.google.com/file/d/1DemoTestFileId123/view?usp=sharing');
      await page.getByRole('button', { name: /เปิดลิงก์คู่กระดาษคำตอบ/ }).click();
      await expect(page.locator('iframe[src*="drive.google.com/file/d/1DemoTestFileId123/preview"]')).toBeVisible();
      await assertLayoutAndHealth(page, consoleErrors, 'WorkspaceSplitScreen');
      // Verify Answer Sheet pane scrolls independently on Mobile, iPad Portrait & iPad Landscape
      const scrolledTop = await page.evaluate(() => {
        const q = document.getElementById("q-row-1");
        let el = q?.parentElement || null;
        while (el && getComputedStyle(el).overflowY !== "auto" && getComputedStyle(el).overflowY !== "scroll") {
          el = el.parentElement;
        }
        if (!el) return -1;
        el.scrollTop = 180;
        return el.scrollTop;
      });
      expect(scrolledTop).toBeGreaterThan(0);
      // Close Split pane so we test Tab 2 cleanly
      await page.getByRole('button', { name: 'ปิดหน้าต่างโจทย์' }).click();

      // 6. Open All-Subjects Study Helpers Drawer & test 118-element Periodic Table + English + Thai/Social
      if (isMobile) {
        await page.getByRole('button', { name: 'ตัวช่วยทำโจทย์' }).click();
      } else {
        await page.getByRole('button', { name: 'ตัวช่วย', exact: true }).click();
      }
      const helpersDrawer = page.getByRole('complementary', { name: 'ศูนย์ตัวช่วย & คลังความจำครบทุกวิชา' });
      await expect(helpersDrawer).toBeVisible();
      await assertLayoutAndHealth(page, consoleErrors, 'StudyHelpersPeriodicTable');

      // Math is the first & default most-versatile tab, Timer is NOT inside Helpers, and KaTeX renders real stacked fractions!
      await expect(helpersDrawer.getByRole('button', { name: 'คิดเลขวิทย์' })).toBeVisible();
      await expect(helpersDrawer.getByRole('button', { name: 'เวลา', exact: true })).toHaveCount(0);
      await helpersDrawer.getByRole('button', { name: 'ตรีโกณ & สูตร' }).click();
      expect(await helpersDrawer.locator('.katex-html .mfrac').count()).toBeGreaterThan(10);

      // Verify answer choices remain clickable even while Helpers Drawer is open!
      await page.evaluate(() => document.getElementById('q-row-3')?.scrollIntoView({ block: 'start' }));
      const q3Choice2 = page.locator('#q-row-3').getByRole('button', { name: '2', exact: true });
      await q3Choice2.click();
      await expect(q3Choice2).toHaveAttribute('aria-pressed', 'true');
      // Unselect Q3 so Tab 2 assertions stay at Q1 correct + Q2 wrong
      await q3Choice2.click();
      await expect(q3Choice2).toHaveAttribute('aria-pressed', 'false');

      // Switch to Chemistry & search Fe (Iron) in 118-element Periodic Table
      await helpersDrawer.getByRole('button', { name: 'เคมี', exact: true }).click();
      await helpersDrawer.getByPlaceholder(/ค้นหาธาตุทั้ง 118 ธาตุ/).fill('Fe');
      await expect(helpersDrawer.getByText('เหล็ก')).toBeVisible();
      await expect(helpersDrawer.getByText('(Iron)')).toBeVisible();

      // Switch to English (12 Tenses) & Thai/Social
      await helpersDrawer.getByRole('button', { name: 'อังกฤษ', exact: true }).click();
      await expect(helpersDrawer.getByText('Present Perfect', { exact: true })).toBeVisible();
      await helpersDrawer.getByRole('button', { name: 'ไทย/สังคม', exact: true }).click();
      await expect(helpersDrawer.getByText(/อาเซียน 10 ประเทศ/)).toBeVisible();
      await assertLayoutAndHealth(page, consoleErrors, 'StudyHelpersAllSubjects');
      await helpersDrawer.getByRole('button', { name: 'ปิดตัวช่วย' }).click();

      // 7. Workspace Tab 2: Mini-Dashboard + Permanent Official Key Lock + Report Errata
      await page.getByRole('tab', { name: /2\. เฉลย/ }).click();
      const miniDash = page.getByRole('region', { name: 'แดชบอร์ดสรุปผลคะแนน' });
      await expect(miniDash).toBeVisible();
      await expect(miniDash.getByText('ได้ 1 จาก 25 ข้อ')).toBeVisible();
      await expect(miniDash.getByText('4%', { exact: true })).toBeVisible();
      await expect(miniDash.getByText('ทำแล้ว 2/25 • แม่นยำ 50%')).toBeVisible();
      await assertLayoutAndHealth(page, consoleErrors, 'WorkspaceTab2MiniDashboard');

      // Verify Q1 official answer key is permanently disabled & has Report button
      const q1GradeRow = page.locator('#q-row-1');
      await expect(q1GradeRow.getByText('ทางการ')).toBeVisible();
      await expect(q1GradeRow.getByRole('button', { name: '3', exact: true })).toBeDisabled();

      // Report errata on Q1
      await q1GradeRow.getByRole('button', { name: /รายงาน/ }).click();
      const reportDialog = page.getByRole('dialog', { name: 'รายงานแก้ไขเฉลยทางการ' });
      await expect(reportDialog).toBeVisible();
      await reportDialog.getByLabel(/รายละเอียด/).fill(`E2E test errata (${runTag})`);
      await reportDialog.getByRole('button', { name: 'ส่งรายงานถึงแอดมิน' }).click();
      await expect(reportDialog).toBeHidden();

      // 8. Admin Console: Real UI Login + Verify Report arrived in ReportsTab with 0 horizontal overflow
      await page.goto('/admin');
      await expect(page.getByRole('textbox', { name: 'รหัสผ่านแอดมิน' })).toBeVisible();
      await page.getByRole('textbox', { name: 'รหัสผ่านแอดมิน' }).fill(adminPw);
      await page.getByRole('button', { name: 'เข้าสู่ระบบ' }).click();
      if (isMobile) {
        await page.getByRole('button', { name: 'รายงาน', exact: true }).click();
      } else {
        await page.getByRole('button', { name: /รายงาน & ข้อความ/ }).click();
      }
      await expect(page.getByText(`E2E test errata (${runTag})`)).toBeVisible();
      await assertLayoutAndHealth(page, consoleErrors, 'AdminReportsTab');
    } finally {
      // Clean up temporary test key & test reports via Admin API
      await request.delete(`/api/admin/keys/${keyId}`);
      const repsRes = await request.get('/api/admin/reports');
      if (repsRes.ok()) {
        const repsJson = await repsRes.json();
        for (const r of repsJson.reports || []) {
          if (String(r.message || '').includes('E2E test errata')) {
            await request.delete(`/api/admin/reports/${r.id}`);
          }
        }
      }
    }
  });
});
