import { beforeAll, beforeEach, expect, test, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { Product } from '@/types/product';
import { markdownFor } from '@/lib/markdown';

const readCatalog = vi.hoisted(() => vi.fn());
vi.mock('@/lib/products/public-catalog', () => ({ getGenuineHomepageCatalog: readCatalog }));

// Isolated renderer fixture only; never seeded or served by the application.
const fixture: Product = {
  id: 'local-render-fixture', slug: 'local-render-fixture', name: 'Local render fixture',
  website_url: 'https://example.org', tagline: 'A fixture for public rendering tests.',
  description: 'Local-only test content.', audience: 'Test runners', features: ['Test feature'],
  categories: ['developer-tools'], pricing: 'Free', platform: 'Web', maker: 'Local test maker',
  color: 'blue', completed_test_count: 0, outbound_click_count: 0,
  published_at: '2026-12-01T00:00:00Z', is_sample: false,
};
let ProductPage: typeof import('@/app/products/[slug]/page').default;
let ComparePage: typeof import('@/app/compare/page').default;
beforeAll(async () => {
  (globalThis as { React?: typeof React }).React = React;
  ProductPage = (await import('@/app/products/[slug]/page')).default;
  ComparePage = (await import('@/app/compare/page')).default;
});
beforeEach(() => {
  readCatalog.mockReset();
  readCatalog.mockImplementation(async (_filters, slug?: string) => ({
    products: !slug || slug === fixture.slug ? [fixture] : [], populatedCategories: [],
  }));
});

test('public detail retains source links and structured data without generated product artwork', async () => {
  const html = renderToStaticMarkup(await ProductPage({ params: Promise.resolve({ slug: fixture.slug }) }));
  expect(html).toContain(fixture.name);
  expect(html).toContain('href="https://example.org"');
  expect(html).toContain('BreadcrumbList');
  expect(html).not.toMatch(/Illustrative workspace|product-artboard|Scout|sample completed/);
  expect(readCatalog).toHaveBeenCalledWith(expect.any(Object), fixture.slug);
  const md = markdownFor(`/products/${fixture.slug}`, {}, { products: [fixture], populatedCategories: [] });
  expect(md).toContain(fixture.name);
  expect(md).toContain('Completed tests: 0');
});

test('missing public details return not-found instead of restoring fixture products', async () => {
  await expect(ProductPage({ params: Promise.resolve({ slug: 'margin' }) })).rejects.toThrow();
  expect(markdownFor('/products/margin')).toBeNull();
});

test('public Markdown omits sample rows even when a caller supplies mixed records', () => {
  const md = markdownFor('/products', {}, {
    products: [fixture, { ...fixture, slug: 'private-sample', name: 'Never render me', is_sample: true }],
    populatedCategories: [],
  });
  expect(md).toContain(fixture.name);
  expect(md).not.toContain('Never render me');
});

test('Compare renders two genuine products in HTML and Markdown and rejects duplicates or samples', async () => {
  const peer: Product = { ...fixture, id: 'peer', slug: 'peer', name: 'Peer Listing', pricing: 'Paid', platform: 'API' };
  const hidden: Product = { ...fixture, id: 'hidden', slug: 'hidden', name: 'Never render me', is_sample: true };
  const products = [fixture, peer, hidden];
  readCatalog.mockResolvedValue({ products: products.filter(product => !product.is_sample), populatedCategories: [] });
  const selection = { a: fixture.slug, b: peer.slug };
  const html = renderToStaticMarkup(await ComparePage({ searchParams: Promise.resolve(selection) }));
  const md = markdownFor('/compare', selection, { products, populatedCategories: [] });
  expect(html).toContain('Local render fixture vs Peer Listing');
  expect(html).toContain('scope="row">Pricing');
  expect(md).toContain('| Pricing | Free | Paid |');
  expect(md).toContain('| Platform | Web | API |');
  for (const slug of [fixture.slug, hidden.slug]) {
    const invalid = { a: fixture.slug, b: slug };
    const invalidHtml = renderToStaticMarkup(await ComparePage({ searchParams: Promise.resolve(invalid) }));
    expect(invalidHtml).toContain('Choose two different published products.');
    expect(invalidHtml).not.toContain('<table');
    expect(markdownFor('/compare', invalid, { products, populatedCategories: [] })).not.toContain('Never render me');
  }
});
