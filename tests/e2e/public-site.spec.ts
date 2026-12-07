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
test('a local draft is saved, restored, and deleted without publication', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/submit');
  await page.getByLabel('Product website').fill('https://example.com');
  await page.getByLabel('Product name', { exact: true }).fill('Pilot project');
  await page.getByLabel('One-line description').fill('A small useful tool for makers.');
  await page.getByLabel('About your product', { exact: true }).fill('A sample description with enough detail to explain the project and its audience.');
  await page.getByRole('button', { name: 'Save local draft' }).click();
  await expect(page.locator('.product-form [role="status"]')).toContainText('Nothing has been submitted');
  await page.reload();
  await expect(page.getByLabel('Product name', { exact: true })).toHaveValue('Pilot project');
  await page.goto('/dashboard');
  if (page.url().includes('/signin')) {
    await expect(page).toHaveURL(/\/signin\?returnTo=%2Fdashboard/);
    await page.goto('/submit');
    await expect(page.getByLabel('Product name', { exact: true })).toHaveValue('Pilot project');
    await page.getByRole('button', { name: 'Delete draft', exact: true }).click();
    await expect(page.locator('.product-form [role="status"]')).toContainText('Local draft deleted');
  } else {
    await expect(page.getByText('Pilot project', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(page.getByText('Pilot project', { exact: true })).toHaveCount(0);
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
  for (const path of ['/', '/products', '/products/margin', '/categories', '/submit', '/signin', '/signup', '/pricing', '/test-drive/margin', '/dashboard/inbox', '/dashboard/profile', '/directories', '/submit-to-directories', '/tools/serp-preview', '/mcp']) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    for (const width of [320, 375, 768]) {
      await page.setViewportSize({ width, height: 812 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    }
  }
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
  await page.getByRole('textbox', { name: 'Your product website', exact: true }).first().fill('https://example.org');
  await page.locator('.reference-hero').getByRole('button', { name: 'Prepare a launch', exact: true }).click();
  await expect(page.getByLabel('Product website', { exact: true })).toHaveValue('https://example.org');
  const signInLink = page.getByRole('link', { name: /Sign in to save to your account/i });
  if (await signInLink.count()) {
    await expect(signInLink).toHaveAttribute('href', /returnTo=%2Fsubmit%3Furl%3Dhttps/);
  }
});

test('URL-first submit blocks unsafe scrape targets without blocking manual entry', async ({ page, request }) => {
  await page.goto('/submit');
  await page.getByLabel('Start with your product URL').fill('http://127.0.0.1:3000');
  await page.getByRole('button', { name: 'Fetch details', exact: true }).click();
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
