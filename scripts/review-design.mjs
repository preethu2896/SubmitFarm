import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
const page = await browser.newPage();
await mkdir('.submitfarm/design-review', { recursive: true });
const results = [];
for (const width of [1280, 375, 320]) {
  await page.setViewportSize({ width, height: 900 });
  for (const path of ['/', '/products', '/products/margin', '/directories', '/pricing', '/signin', '/tools/serp-preview', '/dashboard']) {
    const response = await page.goto(`http://127.0.0.1:3100${path}`, { waitUntil: 'networkidle', timeout: 30000 });
    if (!response?.ok()) throw new Error(`${path}: HTTP ${response?.status()}`);
    await page.evaluate(() => document.fonts.ready);
    results.push(await page.evaluate(({ path, width }) => ({ path, width, overflow: document.documentElement.scrollWidth > innerWidth, font: getComputedStyle(document.body).fontFamily, heading: document.querySelector('h1')?.textContent }), { path, width }));
    await page.screenshot({ path: `.submitfarm/design-review/${width}-${path.replaceAll('/', '_') || 'home'}.png`, fullPage: true });
  }
}
console.log(JSON.stringify(results));
await writeFile('.submitfarm/design-review/results.json', JSON.stringify(results, null, 2));
await browser.close();
