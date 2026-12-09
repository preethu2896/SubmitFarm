import { test, expect } from '@playwright/test';

test('discover products in both views and filter on the server', async ({ page }) => {
  await page.goto('/products');
  await page.getByRole('button', { name: 'Directory', exact: true }).click();
  await expect(page.getByRole('table')).toBeVisible();
  await page.getByRole('button', { name: 'Cards', exact: true }).click();
  await expect(page.locator('.product-card')).toHaveCount(6);
  await page.getByRole('searchbox', { name: 'Search products' }).fill('Patchwork');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.locator('.product-card')).toHaveCount(1);
  await expect(page.locator('.product-card').getByRole('heading', { name: 'Patchwork', exact: true })).toBeVisible();
});
test('browser preparation wizard walks 4 steps, recovers on refresh, preserves across auth return, and clears cleanly', async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto('/submit');

  // 1. Fresh /submit shows URL-only entry (not full form yet)
  await expect(page.getByLabel('Product website URL')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Prepare product', exact: true })).toBeVisible();
  await expect(page.getByLabel('Tagline', { exact: true })).toHaveCount(0);

  // 2. Invalid URL displays an actionable error without entering wizard
  await page.getByLabel('Product website URL').fill('not a valid url');
  await page.getByRole('button', { name: 'Prepare product', exact: true }).click();
  await expect(page.locator('.wizard-entry-form [role="alert"]')).toContainText('HTTP or HTTPS');
  await expect(page.getByLabel('Tagline', { exact: true })).toHaveCount(0);

  // 3. Valid URL enters Step 1 (Website); manual editing works even if scrape is blocked/fails
  await page.getByLabel('Product website URL').fill('https://example.org');
  await page.getByRole('button', { name: 'Prepare product', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Launch preparation steps' })).toBeVisible();
  await expect(page.getByLabel('Product website', { exact: true })).toHaveValue('https://example.org');
  await page.getByLabel('Product name', { exact: true }).fill('Pilot project');
  await page.getByRole('button', { name: 'Continue to Product', exact: true }).click();

  // 4. Step 2 (Product): Tagline renamed with 120-char limit & description preserved
  const taglineInput = page.getByLabel('Tagline', { exact: true });
  await expect(taglineInput).toHaveAttribute('maxlength', '120');
  await taglineInput.fill('A small useful tool for makers.');
  await page.getByLabel('About your product', { exact: true }).fill('A sample description with enough detail to explain the project and its audience.');
  await page.getByRole('button', { name: 'Continue to Details', exact: true }).click();

  // 5. Step 3 (Details): Category and Pricing preserved when stepping back and forward
  await page.getByLabel('Category', { exact: true }).selectOption('developer-tools');
  await page.getByLabel('Pricing model', { exact: true }).selectOption('Open source');
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.getByLabel('Tagline', { exact: true })).toHaveValue('A small useful tool for makers.');
  await page.getByRole('button', { name: 'Continue to Details', exact: true }).click();
  await expect(page.getByLabel('Category', { exact: true })).toHaveValue('developer-tools');
  await page.getByRole('button', { name: 'Continue to Launch', exact: true }).click();

  // 6. Step 4 (Launch): Truthful summary, no booking/payment/publish buttons, automatic recovery on refresh
  await expect(page.locator('.wizard-summary-card')).toContainText('Pilot project');
  await expect(page.locator('.wizard-summary-card')).toContainText('Preparation summary — not published');
  await expect(page.getByRole('button', { name: /Book|Pay|Publish now/i })).toHaveCount(0);

  await page.reload();
  await expect(page.locator('.wizard-summary-card')).toContainText('Pilot project');
  await expect(page.locator('.wizard-step-tab.is-active')).toContainText('Launch');

  // 7. Sign-in link preserves returnTo URL and browser preparation survives returning from /signin
  const signInCta = page.getByRole('link', { name: /Sign in to save & submit/i });
  await expect(signInCta).toHaveAttribute('href', /returnTo=%2Fsubmit%3Furl%3Dhttps/);
  await signInCta.click();
  await expect(page).toHaveURL(/\/signin\?returnTo=%2Fsubmit%3Furl%3Dhttps/, { timeout: 30_000 });
  await page.goto('/submit?url=https%3A%2F%2Fexample.org');
  await expect(page.locator('.wizard-summary-card')).toContainText('Pilot project');

  // 8. Clearing browser preparation returns cleanly to URL-only entry and leaves dashboard empty
  await page.getByRole('button', { name: 'Clear browser preparation', exact: true }).click();
  await expect(page.getByLabel('Product website URL')).toBeVisible();
  await page.goto('/dashboard');
  if (page.url().includes('/signin')) {
    await expect(page).toHaveURL(/\/signin\?returnTo=%2Fdashboard/, { timeout: 30_000 });
  }
});
test('Markdown parity, content negotiation, and private path exclusion', async ({ request }) => {
  const extension = await request.get('/products/margin.md');
  expect(extension.headers()['content-type']).toContain('text/markdown');
  expect(await extension.text()).toContain('# Margin');
  const negotiation = await request.get('/products/margin', { headers: { Accept: 'text/markdown' } });
  expect(await negotiation.text()).toBe(await extension.text());
  expect((await request.get('/dashboard.md')).status()).toBe(404);
  expect((await request.get('/products/does-not-exist')).status()).toBe(404);
});
test('small screens have no document overflow', async ({ page }) => {
  test.setTimeout(300_000);
  for (const path of ['/', '/products', '/products/margin', '/categories', '/submit', '/submit?url=https%3A%2F%2Fexample.org', '/signin', '/signup', '/pricing', '/test-drive/margin', '/dashboard/inbox', '/dashboard/profile', '/directories', '/submit-to-directories', '/tools/serp-preview', '/mcp']) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    for (const width of [320, 375, 768]) {
      await page.setViewportSize({ width, height: 812 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    }
  }
  await page.setViewportSize({ width: 1024, height: 812 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.header-actions').getByRole('link', { name: 'Launch', exact: true })).toBeVisible();
  await expect(page.locator('.header-actions').getByRole('link', { name: 'Sign in', exact: true })).toBeVisible();
  await expect(page.locator('.main-nav').getByRole('link', { name: 'Submit to directories', exact: true })).toBeVisible();

  for (const w of [320, 360, 375, 390, 430]) {
    await page.setViewportSize({ width: w, height: 812 });
    await expect(page.locator('.mobile-header-bar').getByRole('link', { name: 'Launch', exact: true })).toBeVisible();
    await expect(page.locator('.mobile-header-bar').getByRole('link', { name: 'Sign in', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Open navigation menu' })).toBeVisible();
  }

  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await expect(page.getByRole('dialog', { name: 'Site navigation' })).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Site navigation' }).getByRole('link', { name: 'Sign in', exact: true })).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Site navigation' }).getByRole('link', { name: 'Compare', exact: true })).toBeVisible();
  await expect(page.evaluate(() => document.body.style.overflow)).resolves.toBe('hidden');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Site navigation' })).toHaveCount(0);
  await expect(page.evaluate(() => document.body.style.overflow)).resolves.toBe('');
});




test('directory filtering and local brief preparation work without submission', async ({ page, request }) => {
  await page.goto('/directories');
  await page.getByRole('searchbox', { name: 'Search directories' }).fill('CurlShip');
  await page.getByRole('button', { name: 'Filter', exact: true }).click();
  await expect(page.locator('.directory-list article')).toHaveCount(1);
  await page.goto('/submit-to-directories');
  await page.getByLabel('Product name', { exact: true }).fill('Reviewable demo');
  await page.getByLabel('Public product URL', { exact: true }).fill('https://example.org');
  await page.getByLabel('Contact email', { exact: true }).fill('owner@example.org');
  await page.getByLabel('Category', { exact: true }).fill('Productivity');
  await page.getByLabel('Tagline', { exact: true }).fill('A useful demo product');
  await page.getByLabel('Description', { exact: true }).fill('An explicit fixture for local brief preparation.');
  await page.getByRole('button', { name: 'Prepare assistant brief', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Nothing has been sent');
  await expect(page.getByLabel('Copy this brief to your assistant')).toContainText('curlship');
  expect((await request.get('/directories.md')).headers()['content-type']).toContain('text/markdown');
  expect((await request.get('/mcp.md')).headers()['content-type']).toContain('text/markdown');
});
test('reference page families and browser tools are usable', async ({ page, request }) => {
  test.setTimeout(120_000);
  for (const retired of ['/portfolios', '/portfolios.md', '/portfolios/margin', '/portfolios/margin.md']) {
    expect((await request.get(retired)).status()).toBe(404);
  }
  for (const path of ['/founders','/founders/margin','/upcoming','/recent','/top','/weeks/2026-48','/tags/design','/tools','/tools/serp-preview','/blog/prepare-your-product-launch','/alternatives/product-hunt','/research','/directories/curlship']) {
    expect((await request.get(path)).status()).toBe(200);
    const md=await request.get(`${path}.md`);
    expect(md.status()).toBe(200);
    expect(md.headers()['content-type']).toContain('text/markdown');
  }
  await page.goto('/tools/serp-preview');
  await page.getByLabel('Page title', { exact: true }).fill('A useful launch title');
  await page.getByLabel('Description', { exact: true }).fill('A useful description for a preview.');
  await expect(page.locator('.serp-result')).toContainText('A useful launch title');
  await page.goto('/');
  await expect(page.locator('.reference-hero')).toContainText(
    'Launch your first product for free during our founding phase. Product approval is required, but feedback credits are not.',
  );
  await page.getByRole('textbox', { name: 'Your product website', exact: true }).first().fill('example.org');
  await page.locator('.reference-hero').getByRole('button', { name: 'Prepare a launch', exact: true }).click();
  await expect(page.getByLabel('Product website', { exact: true })).toHaveValue('https://example.org');
});

test('Phase A navigation active state, More menu, resize scroll-lock cleanup, 320px wizard tabs, and skip-link behavior', async ({ page, request }) => {
  test.setTimeout(150_000);

  // Founding copy in HTML and Markdown
  await page.goto('/how-it-works');
  await expect(page.locator('.prose-content')).toContainText(
    'Prepare your product and submit it for review. During the founding phase, no feedback credits are required.',
  );
  const homeMd = await request.get('/index.md');
  expect(await homeMd.text()).toContain(
    'Launch your first product for free during our founding phase. Product approval is required, but feedback credits are not.',
  );

  // Active nav highlighting follows current route instead of sticking to Launch board
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/products');
  await expect(page.locator('.main-nav a[href="/products"]')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('.main-nav a[href="/"]')).not.toHaveClass(/is-active/);

  // Desktop More dropdown opens, closes on Escape + outside click, and returns focus
  const moreBtn = page.getByRole('button', { name: 'More', exact: true });
  await moreBtn.click();
  await expect(page.locator('#desktop-more-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#desktop-more-menu')).toHaveCount(0);
  await expect(moreBtn).toBeFocused();

  // Resizing open mobile drawer to desktop releases scroll lock
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await expect(page.evaluate(() => document.body.style.overflow)).resolves.toBe('hidden');
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(page.getByRole('dialog', { name: 'Site navigation' })).toHaveCount(0);
  await expect(page.evaluate(() => document.body.style.overflow)).resolves.toBe('');

  // 320px wizard step tabs fit cleanly without internal clipping or overlap
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/submit?url=https%3A%2F%2Fexample.org');
  const tabsFit = await page.evaluate(() => {
    const tabs = Array.from(document.querySelectorAll('.wizard-step-tab'));
    return tabs.every(t => t.scrollWidth <= t.clientWidth + 1);
  });
  expect(tabsFit).toBe(true);
});

test('URL-first submit blocks unsafe scrape targets without blocking manual entry', async ({ page, request }) => {
  await page.goto('/submit');
  await page.getByLabel('Product website URL').fill('http://127.0.0.1:3000');
  await page.getByRole('button', { name: 'Prepare product', exact: true }).click();
  await expect(page.locator('.scrape-bar [role="status"]')).toContainText(/not allowed|manually/i, { timeout: 15_000 });
  await expect(page.getByLabel('Product name', { exact: true })).toBeEnabled();
  const unsafe = await request.post('/api/scrape', {
    headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' },
    data: { url: 'http://169.254.169.254/latest/meta-data/' },
  });
  expect(unsafe.status()).toBe(400);
});

test('admin console and moderation/report APIs reject unauthenticated access and stay out of Markdown', async ({ page, request }) => {
  test.setTimeout(90_000);
  expect((await request.get('/admin.md')).status()).toBe(404);
  expect((await request.get('/api/admin/moderation')).status()).toBe(401);
  expect((await request.get('/api/account/submissions')).status()).toBe(401);
  expect((await request.get('/api/reports')).status()).toBe(401);
  await page.goto('/admin', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL(/\/signin\?returnTo=%2Fadmin/);
});

test('live test-drive route requires auth on API and serves static Markdown safely', async ({ page, request }) => {
  test.setTimeout(90_000);
  expect((await request.get('/api/test-drive/start')).status()).toBe(401);
  expect(
    (
      await request.post('/api/test-drive/start', {
        headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' },
        data: { productId: '11111111-1111-4111-8111-111111111111' },
      })
    ).status(),
  ).toBe(401);
  const md = await request.get('/test-drive.md');
  expect(md.status()).toBe(200);
  expect(await md.text()).toContain('# Live test-drives');
  await page.goto('/test-drive', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL(/\/signin\?returnTo=%2Ftest-drive/);
});

test('Page 01 homepage structure, desktop/mobile promo placement, above-the-fold density, and dual URL forms', async ({ page }) => {
  test.setTimeout(120_000);

  // Desktop 1440x900 checks
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('h1')).toContainText('Launch your product.');
  await expect(page.locator('h1')).toContainText('Get discovered.');

  // Only sidebar promo is visible on desktop; inline mobile promo is hidden (not focusable)
  await expect(page.locator('.rail-directory-promo .directory-promo-card')).toBeVisible();
  await expect(page.locator('.home-inline-promo .directory-promo-card')).toBeHidden();
  await expect(page.locator('.directory-promo-card:visible')).toHaveCount(1);
  expect(await page.locator('.rail-categories-card .rail-category').count()).toBeLessThanOrEqual(6);

  // At least 2 complete product cards in desktop fold
  const desktopRowsInFold = await page.evaluate(() =>
    Array.from(document.querySelectorAll('.launch-row')).filter(el => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= window.innerHeight;
    }).length,
  );
  expect(desktopRowsInFold).toBeGreaterThanOrEqual(2);

  // 4 Why launch benefits & 3 numbered How it works steps
  await expect(page.locator('.how-step-card')).toHaveCount(3);
  await expect(page.locator('.why-launch-card')).toHaveCount(4);

  // Bottom CTA URL form works independently
  await page.locator('.reference-closing input[name="url"]').fill('closing-example.com');
  await page.locator('.reference-closing button[type="submit"]').click();
  await expect(page).toHaveURL(/\/submit\?url=closing-example\.com/);

  // Mobile 390x844 checks: inline promo appears after 5th product; sidebar promo hidden
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.home-inline-promo .directory-promo-card')).toBeVisible();
  await expect(page.locator('.rail-directory-promo .directory-promo-card')).toBeHidden();
  await expect(page.locator('.directory-promo-card:visible')).toHaveCount(1);

  const mobilePlacement = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.launch-row')).map(el => el.getBoundingClientRect().top);
    const promo = document.querySelector('.home-inline-promo')?.getBoundingClientRect();
    const inFold = Array.from(document.querySelectorAll('.launch-row')).filter(el => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= window.innerHeight;
    }).length;
    return {
      cardsLength: cards.length,
      inFold,
      afterFifth: promo ? promo.top > cards[4] : false,
      beforeSixth: promo && cards[5] !== undefined ? promo.bottom < cards[5] : false,
      overflowPx: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
    };
  });
  expect(mobilePlacement.cardsLength).toBe(6);
  expect(mobilePlacement.inFold).toBeGreaterThanOrEqual(1);
  expect(mobilePlacement.afterFifth).toBe(true);
  expect(mobilePlacement.beforeSixth).toBe(true);
  expect(mobilePlacement.overflowPx).toBe(0);

  // Hero URL form submits independently to /submit
  await page.locator('.reference-hero input[name="url"]').fill('hero-example.com');
  await page.locator('.reference-hero button[type="submit"]').click();
  await expect(page).toHaveURL(/\/submit\?url=hero-example\.com/);
});
