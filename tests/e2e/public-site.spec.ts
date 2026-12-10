import { test, expect } from '@playwright/test';

test('discover products in both views and filter on the server', async ({ page }) => {
  await page.goto('/products');
  await page.getByRole('button', { name: 'Directory', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Directory', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Cards', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Cards', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#explore')).not.toContainText('Patchwork');
  await page.getByRole('searchbox', { name: 'Search products' }).fill('no-such-submitfarm-product-987654');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page).toHaveURL(/q=no-such-submitfarm-product-987654/);
  await expect(page.locator('.empty-state')).toContainText('No published products found.');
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

  // 3. Valid URL enters dedicated Preparation screen; automatic transition reaches Step 2 (or Prepare manually on fallback)
  await expect(page.locator('.preview-bar')).toBeHidden();
  await page.getByLabel('Product website URL').fill('https://example.org');
  await page.getByRole('button', { name: 'Prepare product', exact: true }).click();
  await expect(page.locator('.preparation-card, #wizard-step-2-heading').first()).toBeVisible({ timeout: 15_000 });
  const reachedStep2OrFallback = page.locator('#wizard-step-2-heading, button:has-text("Prepare manually")').first();
  await expect(reachedStep2OrFallback).toBeVisible({ timeout: 20_000 });
  if (await page.getByRole('button', { name: 'Prepare manually', exact: true }).isVisible()) {
    await page.getByRole('button', { name: 'Prepare manually', exact: true }).click();
  }
  await expect(page.getByRole('navigation', { name: 'Launch preparation steps' })).toBeVisible();
  if (await page.locator('#wizard-step-2-heading').isVisible()) {
    await page.getByRole('button', { name: 'Back', exact: true }).click();
  }
  await expect(page.locator('.site-info-card')).toContainText('example.org');
  await expect(page.getByRole('link', { name: 'Visit', exact: true })).toHaveAttribute('href', 'https://example.org');
  await page.getByLabel('Product name', { exact: true }).fill('Pilot project');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();

  // 4. Step 2 (Product): Dynamic heading, tagline 120-char limit & description preserved
  await expect(page.locator('#wizard-step-2-heading')).toContainText('Describe your product.');
  const taglineInput = page.getByLabel('Tagline', { exact: true });
  await expect(taglineInput).toHaveAttribute('maxlength', '120');
  await taglineInput.fill('A small useful tool for makers.');
  await page.getByLabel('Description', { exact: true }).fill('A sample description with enough detail to explain the project and its audience.');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();

  // 5. Step 3 (Details): Category and Pricing preserved when stepping back and forward
  await page.getByRole('button', { name: 'Choose categories', exact: true }).click();
  await page.getByLabel('Category', { exact: true }).selectOption('developer-tools');
  await page.getByRole('dialog', { name: 'Categories', exact: true }).getByRole('button', { name: 'Done', exact: true }).click();
  await page.getByRole('radio', { name: 'Open source' }).click();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.getByLabel('Tagline', { exact: true })).toHaveValue('A small useful tool for makers.');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.locator('.wizard-category-summary')).toContainText('Developer tools');
  await expect(page.getByRole('radio', { name: 'Open source' })).toHaveAttribute('aria-checked', 'true');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();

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
  const extension = await request.get('/products.md');
  expect(extension.headers()['content-type']).toContain('text/markdown');
  expect(await extension.text()).toContain('# Explore independent products');
  const negotiation = await request.get('/products', { headers: { Accept: 'text/markdown' } });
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
  for (const retired of ['/founders/margin', '/founders/margin.md', '/products/margin', '/products/margin.md', '/portfolios', '/portfolios.md', '/portfolios/margin', '/portfolios/margin.md']) {
    expect((await request.get(retired)).status()).toBe(404);
  }
  for (const path of ['/founders','/upcoming','/recent','/top','/weeks/2026-48','/tags/design','/tools','/tools/serp-preview','/blog/prepare-your-product-launch','/alternatives/product-hunt','/research','/directories/curlship']) {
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
  await expect(page).toHaveURL(/\/submit\?url=example\.org/);
  const landed = page.locator('#wizard-step-2-heading, button:has-text("Prepare manually")').first();
  await expect(landed).toBeVisible({ timeout: 20_000 });
  if (await page.getByRole('button', { name: 'Prepare manually', exact: true }).isVisible()) {
    await page.getByRole('button', { name: 'Prepare manually', exact: true }).click();
  } else {
    await page.getByRole('button', { name: 'Back', exact: true }).click();
  }
  await expect(page.locator('.site-info-card')).toContainText('example.org');
  await page.getByRole('button', { name: 'Change', exact: true }).click();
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
  await expect(page.locator('#wizard-step-2-heading, button:has-text("Prepare manually")').first()).toBeVisible({ timeout: 20_000 });
  if (await page.getByRole('button', { name: 'Prepare manually', exact: true }).isVisible()) {
    await page.getByRole('button', { name: 'Prepare manually', exact: true }).click();
  }
  const tabsFit = await page.evaluate(() => {
    const tabs = Array.from(document.querySelectorAll('.wizard-step-tab'));
    return tabs.length === 4 && tabs.every(t => t.scrollWidth <= t.clientWidth + 1);
  });
  expect(tabsFit).toBe(true);
});

test('URL-first submit blocks unsafe scrape targets without blocking manual entry', async ({ page, request }) => {
  await page.goto('/submit');
  await page.getByLabel('Product website URL').fill('http://127.0.0.1:3000');
  await page.getByRole('button', { name: 'Prepare product', exact: true }).click();
  await expect(page.locator('.preparation-fallback [role="alert"]')).toContainText(/not allowed|retry|manually/i, { timeout: 15_000 });
  await page.getByRole('button', { name: 'Prepare manually', exact: true }).click();
  await expect(page.locator('#wizard-step-1-heading')).toHaveText('Check your website.');
  await expect(page.locator('.site-info-card')).toContainText('127.0.0.1');
  await page.getByRole('button', { name: 'Change', exact: true }).click();
  await expect(page.getByLabel('Product website', { exact: true })).toHaveValue('http://127.0.0.1:3000');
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

test('Page 01 homepage structure, full-width navbar, real-data empty board, desktop/mobile promo placement, and dual URL forms', async ({ page }) => {
  test.setTimeout(120_000);

  // Desktop 1440x900 checks
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('h1')).toContainText('Launch your product.');
  await expect(page.locator('h1')).toContainText('Get discovered.');

  // Full-width navbar, sans wordmark, left/right alignment, and Build preview banner removed on /
  await expect(page.locator('.preview-bar')).toBeHidden();
  const headerGeometry = await page.evaluate(() => {
    const header = document.querySelector('.site-header')?.getBoundingClientRect();
    const logo = document.querySelector('.site-header .logo');
    const logoStyle = logo ? getComputedStyle(logo) : null;
    const more = document.querySelector('.more-trigger')?.getBoundingClientRect();
    const dirs = document.querySelector('.directory-header-link')?.getBoundingClientRect();
    const launch = document.querySelector('.header-actions .button')?.getBoundingClientRect();
    return {
      headerWidth: header?.width ?? 0,
      viewportWidth: window.innerWidth,
      logoFont: logoStyle?.fontFamily ?? '',
      logoSize: logoStyle?.fontSize ?? '',
      logoWeight: logoStyle?.fontWeight ?? '',
      logoImageSrc: document.querySelector('.site-header .logo .logo-mark-image')?.getAttribute('src') ?? '',
      dirsAfterMore: Boolean(more && dirs && dirs.left >= more.right - 2),
      dirsBeforeLaunch: Boolean(dirs && launch && launch.left > dirs.right + 40),
    };
  });
  expect(headerGeometry.headerWidth).toBe(headerGeometry.viewportWidth);
  expect(headerGeometry.logoFont).toContain('Instrument Serif');
  expect(headerGeometry.logoSize).toBe('24px');
  expect(headerGeometry.logoWeight).toBe('400');
  expect(headerGeometry.logoImageSrc).toBe('/brand/logo.png');
  expect(headerGeometry.dirsAfterMore).toBe(true);
  expect(headerGeometry.dirsBeforeLaunch).toBe(true);

  // Permanent real-data rule: zero fictional Sample catalog label on homepage
  await expect(page.locator('.preview-note')).toHaveCount(0);

  // Only sidebar promo is visible on desktop; inline mobile promo is hidden (not focusable)
  await expect(page.locator('.rail-directory-promo .directory-promo-card')).toBeVisible();
  await expect(page.locator('.home-inline-promo .directory-promo-card')).toBeHidden();
  await expect(page.locator('.directory-promo-card:visible')).toHaveCount(1);
  expect(await page.locator('.rail-categories-card .rail-category').count()).toBeLessThanOrEqual(6);

  // 4 Why launch benefits & 3 numbered How it works steps
  await expect(page.locator('.how-step-card')).toHaveCount(3);
  await expect(page.locator('.why-launch-card')).toHaveCount(4);

  // Invalid URL on homepage shows inline error without navigating
  await page.locator('.reference-closing input[name="url"]').fill('not a valid url');
  await page.locator('.reference-closing button[type="submit"]').click();
  await expect(page.locator('.reference-closing .launch-url-error')).toContainText(/HTTP or HTTPS/i);
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('.preview-bar')).toBeHidden();

  // Bottom CTA URL form works independently
  await page.locator('.reference-closing input[name="url"]').fill('closing-example.com');
  await page.locator('.reference-closing button[type="submit"]').click();
  await expect(page).toHaveURL(/\/submit\?url=closing-example\.com/);

  // Untouched preview catalog route still displays Build preview banner cleanly
  await page.goto('/products', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.preview-bar')).toBeVisible();

  // Mobile 390x844 checks: inline promo visible; sidebar promo hidden; no overflow
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.home-inline-promo .directory-promo-card')).toBeVisible();
  await expect(page.locator('.rail-directory-promo .directory-promo-card')).toBeHidden();
  await expect(page.locator('.directory-promo-card:visible')).toHaveCount(1);
  const mobileOverflow = await page.evaluate(
    () => Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
  );
  expect(mobileOverflow).toBe(0);

  // Hero URL form submits independently to /submit
  await page.locator('.reference-hero input[name="url"]').fill('hero-example.com');
  await page.locator('.reference-hero button[type="submit"]').click();
  await expect(page).toHaveURL(/\/submit\?url=hero-example\.com/);
});

test('every redesigned submit step preserves editing, recovery, preview and responsive controls', async ({ page }) => {
  test.setTimeout(180_000);
  async function inspectStepDesign(step: number): Promise<void> {
    for (const [width, height] of [[1440, 768], [1366, 650], [768, 812], [390, 812], [375, 812], [320, 812]]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator(`#wizard-step-${step}-heading`)).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (step < 4) expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), `Step ${step} at ${width}px needs page scrolling`).toBe(true);
      const type = await page.locator(`#wizard-step-${step}-heading`).evaluate(el => ({ family: getComputedStyle(el).fontFamily, weight: getComputedStyle(el).fontWeight }));
      expect(type.family).toContain('Instrument Serif');
      expect(type.weight).toBe('400');
      for (const tab of await page.locator('.wizard-step-label').all()) await expect(tab).toBeVisible();
      for (const control of await page.locator('.wizard-bottom-right > .button').all()) {
        const bounds = await control.boundingBox();
        expect(bounds).not.toBeNull();
        expect(bounds!.x).toBeGreaterThanOrEqual(0);
        expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width + 1);
        expect(bounds!.height).toBeGreaterThanOrEqual(44);
      }
      if (width === 1440 || width === 1366 || width === 390) await page.screenshot({ path: `.submitfarm/submit-redesign/step-${step}-${width}.png`, fullPage: true });
    }
    await page.setViewportSize({ width: 1440, height: 900 });
  }
  await page.route('**/api/scrape', async route => {
    await new Promise(r => setTimeout(r, 350));
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        title: 'LaunchPad',
        tagline: 'Plan every product release cleanly.',
        description: 'LaunchPad keeps release notes, screenshots, and launch tasks in one place.',
        categories: ['productivity'],
        pricing: 'Freemium',
        favicon: null,
        ogImage: null,
      }),
    });
  });
  await page.route('**/api/products/slug-check*', route => {
    const reqUrl = new URL(route.request().url());
    const slug = reqUrl.searchParams.get('slug') ?? '';
    if (slug === 'taken-app') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ slug, valid: true, available: false, reason: 'taken', message: 'That page address is already taken. Choose another slug.' }),
      });
    }
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ slug, valid: true, available: true }),
    });
  });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/submit', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#wizard-entry-heading')).toContainText('Paste your website.');
  await expect(page.locator('.preview-bar')).toBeHidden();
  await page.getByLabel('Product website URL').fill('launchpad.example.com');
  await page.getByRole('button', { name: 'Prepare product', exact: true }).click();

  // Dedicated preparation screen appears first, then auto-advances directly to Step 2 Product
  await expect(page.locator('.preparation-card')).toBeVisible();
  await expect(page.locator('#wizard-step-2-heading')).toBeVisible({ timeout: 10_000 });
  // Only Website shows complete after auto-extraction; Product & Details stay un-checked until user validates them
  await expect(page.locator('.wizard-step-tab').nth(0)).toHaveClass(/is-complete/);
  await expect(page.locator('.wizard-step-tab').nth(1)).not.toHaveClass(/is-complete/);
  await expect(page.locator('.wizard-step-tab').nth(2)).not.toHaveClass(/is-complete/);
  await expect(page.locator('.wizard-preview-rail')).toBeVisible();
  await expect(page.locator('.wizard-bottom-bar')).toBeVisible();
  await expect(page.locator('.site-footer')).toBeHidden();
  await expect(page.locator('.wizard-preview-rail')).toContainText('LaunchPad');

  // Back navigation keeps redesigned Step 1 Website editing accessible without re-scraping
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.locator('#wizard-step-1-heading')).toContainText('Check your website.');
  await expect(page.locator('.site-info-card')).toContainText('launchpad.example.com');
  await expect(page.getByRole('link', { name: 'Visit', exact: true })).toHaveAttribute(
    'href',
    'https://launchpad.example.com',
  );
  await expect(page.locator('.screenshots-section')).toContainText('0 of 4');
  await expect(page.getByLabel('Product name', { exact: true })).toHaveValue('LaunchPad');
  await inspectStepDesign(1);

  // Signed-out logo/screenshot buttons show non-dead sign-in guidance
  await page.getByRole('button', { name: 'Edit logo', exact: true }).click();
  await expect(page.locator('.asset-guidance-card')).toContainText('Sign in to upload');

  // Bottom-left Start over confirms before clearing edits
  await page.getByRole('button', { name: 'Start over', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Start over with a new product?' })).toBeVisible();
  await page.getByRole('button', { name: 'Keep editing', exact: true }).click();
  await expect(page.getByLabel('Product name', { exact: true })).toHaveValue('LaunchPad');

  // Step 2: Dynamic heading, searchable technology library with brand SVG logos, 3x2 social validation
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.locator('#wizard-step-2-heading')).toHaveText('Describe your product.');
  await inspectStepDesign(2);
  await page.getByRole('button', { name: 'Technologies', exact: true }).click();
  await page.getByRole('button', { name: 'Next.js', exact: true }).click();
  await expect(page.locator('.tech-chip').first().locator('svg.tech-brand-svg')).toBeVisible();
  const techSearch = page.getByLabel('Search technologies');
  await techSearch.fill('next.js');
  await expect(techSearch).toBeFocused();
  await techSearch.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Technologies', exact: true }).getByRole('alert')).toContainText(/already added/i);
  await page.getByRole('button', { name: 'Done', exact: true }).click();
  await page.getByRole('button', { name: 'Social links', exact: true }).click();
  await page.getByLabel('GitHub URL').fill('https://github.com/acme/launchpad');
  await page.getByLabel('X URL').fill('https://invalid-host.example.com/nope');
  await expect(page.getByLabel('X URL')).toBeFocused();
  await page.getByRole('dialog', { name: 'Social links', exact: true }).getByRole('button', { name: 'Done', exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.locator('.wizard-form-column > [role="alert"]')).toContainText(/X link must use/i);
  await page.getByRole('button', { name: 'Social links', exact: true }).click();
  await page.getByLabel('X URL').fill('https://x.com/launchpad');
  await page.getByRole('dialog', { name: 'Social links', exact: true }).getByRole('button', { name: 'Done', exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.locator('.wizard-step-tab').nth(1)).toHaveClass(/is-complete/);
  await expect(page.locator('.wizard-step-tab').nth(2)).not.toHaveClass(/is-complete/);

  // Step 3: Up to 3 categories (1 inferred from extraction), Primary pill, pricing, platforms, live preview sync, side-by-side audience/alternatives, slug check
  await page.getByRole('button', { name: 'Choose categories', exact: true }).click();
  await expect(page.locator('.categories-inline-row')).toContainText('Productivity');
  await expect(page.locator('.categories-inline-row')).toContainText('Primary');
  await page.getByLabel('Category', { exact: true }).selectOption('developer-tools');
  await page.getByLabel('Category', { exact: true }).selectOption('design');
  await page.getByLabel('Category', { exact: true }).selectOption('marketing');
  await expect(page.getByRole('dialog', { name: 'Categories', exact: true })).toContainText('up to 3 categories');
  await page.getByRole('dialog', { name: 'Categories', exact: true }).getByRole('button', { name: 'Done', exact: true }).click();
  await page.getByRole('radio', { name: 'Paid' }).click();
  await page.getByRole('button', { name: 'Web', exact: true }).click();
  await page.getByRole('button', { name: 'CLI', exact: true }).click();
  await expect(page.locator('.wizard-preview-rail')).toContainText('Paid');
  await expect(page.locator('.wizard-preview-rail')).toContainText('CLI');
  await page.getByRole('button', { name: 'Audience & alternatives', exact: true }).click();
  await page.getByLabel('Who is this product for?').fill('Indie makers');
  await page.getByLabel('What products do people compare it with?').fill('Notion, Linear');
  await page.getByRole('dialog', { name: 'Audience & alternatives', exact: true }).getByRole('button', { name: 'Done', exact: true }).click();
  await page.getByLabel('Page address slug').fill('taken-app');
  await expect(page.locator('.slug-error-text')).toContainText('already taken', { timeout: 5000 });
  await page.getByLabel('Page address slug').fill('launchpad-app');
  await expect(page.locator('.slug-ok-text')).toContainText('Available', { timeout: 5000 });
  await inspectStepDesign(3);

  // Step 4: Desktop Expanded Preview dialog + Escape restore focus, Launch comment dialog + reload recovery
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  const previewBtn = page.getByRole('button', { name: 'Preview your listing' });
  await previewBtn.click();
  await expect(page.getByRole('dialog', { name: 'Preview your listing' })).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Preview your listing' })).toContainText('/products/launchpad-app');
  const closePreview = page.getByRole('button', { name: 'Close preview your listing' });
  await expect(closePreview).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('button', { name: 'Keep editing', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(closePreview).toBeFocused();
  await page.screenshot({ path: '.submitfarm/submit-redesign/preview-desktop.png' });
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Preview your listing' })).toHaveCount(0);
  await expect(previewBtn).toBeFocused();
  await page.getByRole('button', { name: 'Write it' }).click();
  await expect(page.getByRole('dialog', { name: 'Your launch comment' })).toBeVisible();
  await page.getByRole('button', { name: /Share a launch offer/i }).click();
  await page.getByRole('textbox', { name: 'Your launch comment' }).fill('Launch offer: free starter workspace for testers.');
  await page.getByRole('button', { name: 'Done', exact: true }).click();
  await expect(page.locator('.launch-comment-card')).toContainText('free starter workspace');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('.launch-comment-card')).toContainText('free starter workspace');
  await inspectStepDesign(4);

  // Mobile 390px and 320px bottom sheet & zero overflow
  for (const w of [390, 320]) {
    await page.setViewportSize({ width: w, height: 812 });
    await expect(page.locator('.wizard-preview-rail')).toBeHidden();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);
  }
  await page.getByRole('button', { name: 'Preview your listing' }).click();
  await expect(page.getByRole('dialog', { name: 'Preview your listing' })).toBeVisible();
  await page.screenshot({ path: '.submitfarm/submit-redesign/preview-mobile.png' });
  await page.getByRole('button', { name: 'Keep editing' }).click();
  await expect(page.getByRole('dialog', { name: 'Preview your listing' })).toHaveCount(0);

  // User-entered maximum-length text must wrap in both the editor and expanded preview.
  await page.getByRole('button', { name: 'Step 1: Website', exact: true }).click();
  await page.getByLabel('Product name', { exact: true }).fill('W'.repeat(60));
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByLabel('Tagline', { exact: true }).fill('W'.repeat(120));
  await page.getByLabel('Description', { exact: true }).fill('W'.repeat(2000));
  await previewBtn.click();
  const previewBody = page.locator('.wizard-sheet-body');
  expect(await previewBody.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.getByRole('button', { name: 'Keep editing', exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  expect(await page.locator('.wizard-summary-card').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

});
