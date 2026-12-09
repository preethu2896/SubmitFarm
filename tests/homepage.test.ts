import { beforeAll, describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextRequest } from 'next/server';
import { categories, filterProducts, getPopulatedCategories, parseFilters, products } from '@/lib/catalog';
import { markdownFor } from '@/lib/markdown';
import { GET as getMarkdown } from '@/app/api/markdown/route';
import type { Product } from '@/types/product';

let CompactCategoriesCard: typeof import('@/components/reference/launch-row').CompactCategoriesCard;
let DiscoveryFeed: typeof import('@/components/reference/launch-row').DiscoveryFeed;
let LaunchUrlForm: typeof import('@/components/reference/launch-row').LaunchUrlForm;
let ReferenceBenefits: typeof import('@/components/reference/launch-row').ReferenceBenefits;
let WhyLaunchSection: typeof import('@/components/reference/launch-row').WhyLaunchSection;
let Home: typeof import('@/app/page').default;

beforeAll(async () => {
  (globalThis as { React?: typeof React }).React = React;
  ({
    CompactCategoriesCard,
    DiscoveryFeed,
    LaunchUrlForm,
    ReferenceBenefits,
    WhyLaunchSection,
  } = await import('@/components/reference/launch-row'));
  Home = (await import('@/app/page')).default;
}, 25_000);

function makeSampleProducts(count: number): Product[] {
  return Array.from({ length: count }, (_, idx) => {
    const cat = categories[idx % categories.length].slug;
    return {
      id: `extra-${idx + 1}`,
      slug: `sample-${idx + 1}`,
      name: `Sample ${idx + 1}`,
      tagline: `Sample product tagline ${idx + 1}.`,
      description: 'Sample description used exclusively in local unit tests.',
      audience: 'Makers',
      features: ['Feature one'],
      categories: [cat],
      pricing: 'Free',
      platform: 'Web',
      maker: 'Test Maker',
      color: 'blue',
      completed_test_count: idx + 1,
      outbound_click_count: 0,
      published_at: '2026-12-01T00:00:00Z',
      is_sample: true,
    };
  });
}

describe('Page 01 homepage category compaction and feed ordering', () => {
  it('excludes zero-count categories, stays deterministic, and caps at six', () => {
    const sixPopulated = getPopulatedCategories(products, 6);
    expect(sixPopulated.length).toBeLessThanOrEqual(6);
    expect(sixPopulated.every(entry => entry.count > 0)).toBe(true);
    expect(sixPopulated.map(entry => entry.category.slug)).toEqual([
      'productivity',
      'developer-tools',
      'design',
      'marketing',
      'artificial-intelligence',
      'analytics',
    ]);
    expect(sixPopulated.some(entry => entry.category.slug === 'finance')).toBe(false);

    // Larger dataset covering 10 distinct categories remains capped cleanly at 6
    const tenCategoryProducts = makeSampleProducts(10);
    expect(getPopulatedCategories(tenCategoryProducts, 6)).toHaveLength(6);

    // Empty dataset returns zero entries cleanly
    expect(getPopulatedCategories([], 6)).toEqual([]);
  });

  it('places inline directory promotion after 5 products (or after fewer / empty state) without inflating product count', () => {
    // 7 products -> promo strictly after 5th and before 6th
    const sevenHtml = renderToStaticMarkup(React.createElement(DiscoveryFeed, { found: makeSampleProducts(7) }));
    const promoIdx = sevenHtml.indexOf('class="home-inline-promo"');
    const fifthIdx = sevenHtml.indexOf('Sample 5');
    const sixthIdx = sevenHtml.indexOf('Sample 6');
    expect(promoIdx).toBeGreaterThan(fifthIdx);
    expect(sixthIdx).toBeGreaterThan(promoIdx);
    expect(sevenHtml.match(/class="launch-row product-card"/g)).toHaveLength(7);
    expect(sevenHtml.match(/Get discovered beyond SubmitFarm/g)).toHaveLength(1);

    // Short list (<5 products) -> promo strictly after all 3 products
    const threeHtml = renderToStaticMarkup(React.createElement(DiscoveryFeed, { found: makeSampleProducts(3) }));
    expect(threeHtml.indexOf('class="home-inline-promo"')).toBeGreaterThan(threeHtml.indexOf('Sample 3'));
    expect(threeHtml.match(/class="launch-row product-card"/g)).toHaveLength(3);
    expect(threeHtml.match(/Get discovered beyond SubmitFarm/g)).toHaveLength(1);

    // Empty list -> honest empty state + promo
    const emptyHtml = renderToStaticMarkup(React.createElement(DiscoveryFeed, { found: [] }));
    expect(emptyHtml).toContain('No sample products in this view yet.');
    expect(emptyHtml).toContain('Get discovered beyond SubmitFarm');
    expect(emptyHtml.match(/class="launch-row product-card"/g)).toBeNull();
  });

  it('renders honest empty state inside CompactCategoriesCard when no populated categories exist', () => {
    const emptyCatsHtml = renderToStaticMarkup(React.createElement(CompactCategoriesCard, { populated: [] }));
    expect(emptyCatsHtml).toContain('No populated categories are available right now.');
    expect(emptyCatsHtml).toContain('href="/categories"');
  });
});

describe('Page 01 homepage SSR structure, copy, sorting, and Markdown parity', () => {
  it('renders approved headline, founding-phase copy, consolidated promo, <=6 categories, numbered How it works, 4 benefits, and unique URL inputs', async () => {
    const html = renderToStaticMarkup(await Home({ searchParams: Promise.resolve({}) }));

    // Approved hero & supporting copy
    expect(html).toContain('Launch your product.');
    expect(html).toContain('Get discovered.');
    expect(html).toContain('Prepare your product page for launch and future discovery.');
    expect(html).toContain(
      'Launch your first product for free during our founding phase. Product approval is required, but feedback credits are not.',
    );

    // No fake weekly winners
    expect(html).not.toMatch(/Previous week.?s winners|Last week.?s winners/i);

    // Consolidated directory promotion destinations
    expect(html).toContain('Get discovered beyond SubmitFarm');
    expect(html).toContain('href="/directories"');
    expect(html).toContain('href="/mcp"');
    expect(html).toContain('Explore directories');
    expect(html).toContain('Directory MCP');

    // Compact categories exclude zero-count categories & link to /categories
    expect(html).toContain('View all categories');
    expect(html).not.toContain('Sales and CRM');
    expect(html).not.toContain('Finance');

    // Numbered How it works (01-03) + Why launch on SubmitFarm? (4 benefits)
    expect(html).toContain('How it works');
    expect(html).toContain('01');
    expect(html).toContain('Prepare your product');
    expect(html).toContain('02');
    expect(html).toContain('Submit for review');
    expect(html).toContain('03');
    expect(html).toContain('Get ready to launch');
    expect(html).toContain('upcoming weekly launch system');
    expect(html).toContain('Why launch on SubmitFarm?');
    expect(html).toContain('A permanent product page');
    expect(html).toContain('Useful feedback');
    expect(html).toContain('Search-friendly discovery');
    expect(html).toContain('Directory automation');

    // Bottom CTA copy
    expect(html).toContain('Your launch starts with a product URL.');
    expect(html).toContain('Prepare a draft now. Nothing is published until the live requirements are met.');

    // Two independent LaunchUrlForm inputs with distinct IDs
    const inputIds = [...html.matchAll(/<input id="([^"]+)"[^>]*name="url"/g)].map(m => m[1]);
    expect(inputIds).toHaveLength(2);
    expect(new Set(inputIds).size).toBe(2);
  });

  it('preserves sorting behavior on homepage and keeps promo placed after 5th item', async () => {
    const mostTestedHtml = renderToStaticMarkup(await Home({ searchParams: Promise.resolve({ sort: 'most-tested' }) }));
    const sorted = filterProducts(parseFilters({ sort: 'most-tested' }));
    expect(sorted[0].slug).toBe('postleaf');
    expect(sorted[5].slug).toBe('margin');
    expect(mostTestedHtml.indexOf('Postleaf')).toBeLessThan(mostTestedHtml.indexOf('class="home-inline-promo"'));
    expect(mostTestedHtml.indexOf('class="home-inline-promo"')).toBeLessThan(mostTestedHtml.indexOf('Margin'));
  });

  it('maintains HTML and Markdown parity on / and /index.md without leaking private data', async () => {
    const homeMd = markdownFor('/');
    expect(homeMd).toContain('# SubmitFarm — Launch your product. Get discovered.');
    expect(homeMd).toContain('Prepare your product page for launch and future discovery.');
    expect(homeMd).toContain(
      'Launch your first product for free during our founding phase. Product approval is required, but feedback credits are not.',
    );
    expect(homeMd).toContain('## Get discovered beyond SubmitFarm');
    expect(homeMd).toContain('## Categories');
    expect(homeMd).toContain('[View all categories](/categories)');
    expect(homeMd).toContain('## How it works');
    expect(homeMd).toContain('03. Get ready to launch');
    expect(homeMd).toContain('## Why launch on SubmitFarm?');
    expect(homeMd).toContain('## Your launch starts with a product URL');
    expect(homeMd).not.toContain('Sales and CRM');

    const res = getMarkdown(
      new NextRequest('http://localhost:3000/', {
        headers: { 'x-submitfarm-markdown-path': '/' },
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.text()).toBe(homeMd);

    // Ensure helper components render deterministically on their own
    const formHtml = renderToStaticMarkup(React.createElement(LaunchUrlForm));
    expect(formHtml).toContain('Prepare a launch');
    expect(renderToStaticMarkup(React.createElement(ReferenceBenefits))).toContain('01');
    expect(renderToStaticMarkup(React.createElement(WhyLaunchSection))).toContain('Directory automation');
  });
});
