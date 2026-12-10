import { readFile } from 'node:fs/promises';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextRequest } from 'next/server';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  authorizeBadgeRequest,
  BADGE_ASSET_FILES,
  BADGE_HEIGHT,
  BADGE_THEMES,
  BADGE_TYPES,
  BADGE_WIDTH,
  buildBadgeHtmlSnippet,
  buildBadgeImageUrl,
  buildBadgeMarkdownSnippet,
  isValidBadgeSlug,
  parseBadgeTheme,
  parseBadgeType,
} from '@/lib/badges';
import { GET as getBadgeRoute } from '@/app/api/badge/[slug]/route';
import { MedalBadge } from '@/components/ui/medal';
import { PremiumCrownIcon } from '@/components/ui/premium-crown';
import { Logo } from '@/components/ui/logo';
import { LaunchRow } from '@/components/reference/launch-row';
import { ProductCard } from '@/components/product-card';
import { products as sampleCatalog } from '@/lib/catalog';
import type { Product } from '@/types/product';

function readPngDimensions(buffer: Buffer): { width: number; height: number } {
  // PNG signature (8 bytes) + IHDR length (4) + "IHDR" (4) + width BE (4) + height BE (4)
  const signature = '89504e470d0a1a0a';
  expect(buffer.subarray(0, 8).toString('hex')).toBe(signature);
  expect(buffer.subarray(12, 16).toString('ascii')).toBe('IHDR');
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
  };
}

describe('Branding assets, 220x48 badges, /api/badge/[slug], medals, and crown', () => {
  beforeAll(() => {
    (globalThis as { React?: typeof React }).React = React;
  });

  it('keeps all eight badge PNG files optimized to exact 220x48 dimensions without oversize payloads', async () => {
    for (const type of BADGE_TYPES) {
      for (const theme of BADGE_THEMES) {
        const filename = BADGE_ASSET_FILES[type][theme];
        const filePath = path.join(process.cwd(), 'public', 'badges', filename);
        const bytes = await readFile(filePath);
        const { width, height } = readPngDimensions(bytes);
        expect(width, `${filename} width`).toBe(BADGE_WIDTH);
        expect(height, `${filename} height`).toBe(BADGE_HEIGHT);
        expect(bytes.byteLength, `${filename} file size`).toBeLessThan(40_000);
      }
    }
  });

  it('normalizes theme/type defaults cleanly and validates slugs', () => {
    expect(parseBadgeTheme(null)).toBe('light');
    expect(parseBadgeTheme('')).toBe('light');
    expect(parseBadgeTheme('DARK')).toBe('dark');
    expect(parseBadgeTheme('neon')).toBeNull();

    expect(parseBadgeType(null)).toBe('featured');
    expect(parseBadgeType('')).toBe('featured');
    expect(parseBadgeType('first')).toBe('first');
    expect(parseBadgeType('fourth')).toBeNull();

    expect(isValidBadgeSlug('margin')).toBe(true);
    expect(isValidBadgeSlug('my-product-2')).toBe(true);
    expect(isValidBadgeSlug('../secret')).toBe(false);
    expect(isValidBadgeSlug('bad_slug')).toBe(false);
  });

  it('rejects invalid slugs, invalid params, unconfigured/sample/unpublished products, and unverified winner badges', async () => {
    const invalidSlugRes = await getBadgeRoute(
      new NextRequest('http://localhost:3000/api/badge/..bad'),
      { params: Promise.resolve({ slug: '..bad' }) },
    );
    expect(invalidSlugRes.status).toBe(400);

    const invalidThemeRes = await getBadgeRoute(
      new NextRequest('http://localhost:3000/api/badge/margin?theme=purple'),
      { params: Promise.resolve({ slug: 'margin' }) },
    );
    expect(invalidThemeRes.status).toBe(400);

    const invalidTypeRes = await getBadgeRoute(
      new NextRequest('http://localhost:3000/api/badge/margin?type=winner'),
      { params: Promise.resolve({ slug: 'margin' }) },
    );
    expect(invalidTypeRes.status).toBe(400);

    // Sample catalog slugs must never be served as genuine badges
    const sampleSlug = sampleCatalog[0].slug;
    const sampleOutcome = await authorizeBadgeRequest({
      slug: sampleSlug,
      theme: 'light',
      type: 'featured',
      lookup: async () => ({ status: 'not_found' }),
    });
    expect(sampleOutcome).toEqual({
      allowed: false,
      httpStatus: 404,
      message: 'Badge is available only for genuine published products.',
    });

    // Unavailable verification fails closed cleanly
    const unavailableOutcome = await authorizeBadgeRequest({
      slug: 'real-product',
      theme: 'light',
      type: 'featured',
      lookup: async () => ({ status: 'unavailable' }),
    });
    expect(unavailableOutcome.allowed).toBe(false);
    if (!unavailableOutcome.allowed) expect(unavailableOutcome.httpStatus).toBe(503);

    // Genuine published product gets featured light/dark but NEVER unverified winner badges
    for (const rankType of ['first', 'second', 'third'] as const) {
      const winnerDenied = await authorizeBadgeRequest({
        slug: 'real-product',
        theme: 'dark',
        type: rankType,
        lookup: async slug => ({
          status: 'found',
          product: { id: 'p-1', slug, name: 'Real Product', verifiedWinnerRank: null },
        }),
      });
      expect(winnerDenied.allowed).toBe(false);
      if (!winnerDenied.allowed) expect(winnerDenied.httpStatus).toBe(403);
    }

    const featuredAllowed = await authorizeBadgeRequest({
      slug: 'real-product',
      theme: 'dark',
      type: 'featured',
      lookup: async slug => ({
        status: 'found',
        product: { id: 'p-1', slug, name: 'Real Product', verifiedWinnerRank: null },
      }),
    });
    expect(featuredAllowed.allowed).toBe(true);
    if (featuredAllowed.allowed) expect(featuredAllowed.filename).toBe('featured-dark.png');
  });

  it('builds escaped product-specific HTML and Markdown embed codes with light/dark support', () => {
    const html = buildBadgeHtmlSnippet({
      slug: 'real-product',
      productName: 'Acme "Quote" & <Tag>',
      theme: 'dark',
      type: 'featured',
    });
    expect(html).toContain('/products/real-product');
    expect(html).toContain('/api/badge/real-product?theme=dark&amp;type=featured');
    expect(html).toContain('width="220" height="48"');
    expect(html).toContain('Acme &quot;Quote&quot; &amp; &lt;Tag&gt;');

    const md = buildBadgeMarkdownSnippet({
      slug: 'real-product',
      productName: 'Acme [App]',
      theme: 'light',
      type: 'featured',
    });
    expect(md).toContain('[![Acme \\[App\\] — Featured on SubmitFarm]');
    expect(md).toContain(buildBadgeImageUrl('real-product', 'light', 'featured'));
  });

  it('renders logo mark, medals, white crown in #0033FF circle, and sponsored styling cleanly', () => {
    const logoHtml = renderToStaticMarkup(React.createElement(Logo));
    expect(logoHtml).toContain('src="/brand/logo.png"');
    expect(logoHtml).toContain('Submit<span class="brand-accent">Farm</span>');

    const crownHtml = renderToStaticMarkup(React.createElement(PremiumCrownIcon, { size: 18 }));
    expect(crownHtml).toContain('fill="#0033FF"');
    expect(crownHtml).toContain('fill="#FFFFFF"');
    expect(crownHtml).toContain('aria-label="Premium product"');

    const goldHtml = renderToStaticMarkup(React.createElement(MedalBadge, { rank: 1, size: 22 }));
    const silverHtml = renderToStaticMarkup(React.createElement(MedalBadge, { rank: 2, size: 22 }));
    const bronzeHtml = renderToStaticMarkup(React.createElement(MedalBadge, { rank: 3, size: 22 }));
    expect(goldHtml).toContain('/medals/gold.png');
    expect(silverHtml).toContain('/medals/silver.png');
    expect(bronzeHtml).toContain('/medals/bronze.png');

    const sponsoredProduct: Product = {
      id: 'prod-1',
      slug: 'real-app',
      name: 'Real App',
      tagline: 'Honest real-data preview.',
      description: 'Description for testing sponsored component.',
      audience: 'Makers',
      features: ['Feature one'],
      categories: ['ai-tools'],
      pricing: 'Freemium',
      platform: 'Web',
      maker: 'Real Maker',
      color: 'blue',
      completed_test_count: 4,
      outbound_click_count: 1,
      published_at: '2026-12-01T00:00:00Z',
      is_sample: false,
      is_premium: true,
      is_sponsored: true,
      weekly_rank: 1,
    };
    const rowHtml = renderToStaticMarkup(React.createElement(LaunchRow, { product: sponsoredProduct }));
    expect(rowHtml).toContain('launch-row product-card is-sponsored');
    expect(rowHtml).toContain('premium-crown-badge');
    expect(rowHtml).toContain('/medals/gold.png');
    expect(rowHtml).toContain('Sponsored');

    const cardHtml = renderToStaticMarkup(React.createElement(ProductCard, { product: sponsoredProduct }));
    expect(cardHtml).toContain('product-card discovery-card is-sponsored');
    expect(cardHtml).toContain('premium-crown-badge');
    expect(cardHtml).toContain('/medals/gold.png');
  });
});
