import { beforeAll, describe, expect, it, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextRequest } from 'next/server';
import { categories, parseFilters, products } from '@/lib/catalog';
import { buildHomepageCatalog, filterGenuineProducts } from '@/lib/products/public-catalog';
import { markdownFor } from '@/lib/markdown';
import { GET as getMarkdown } from '@/app/api/markdown/route';
import { currentLaunchWeekStart } from '@/lib/launch-week-preview';
import { boardVotingWindow, formatVotingCountdown } from '@/lib/board-voting-window';
import { Catalog } from '@/components/directory/catalog';
import WeekResultsPage from '@/app/weeks/[week]/page';
import type { Product } from '@/types/product';

vi.mock('@/lib/products/weekly-vote-viewer', () => ({
  getWeeklyVoteViewer: async () => 'guest',
}));
vi.mock('next/navigation', async importOriginal => ({
  ...await importOriginal<typeof import('next/navigation')>(),
  useRouter: () => ({ refresh: vi.fn() }),
}));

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

function makeProducts(count: number, isSample: boolean): Product[] {
  return Array.from({ length: count }, (_, idx) => {
    const cat = categories[idx % categories.length].slug;
    return {
      id: `${isSample ? 'sample' : 'real'}-${idx + 1}`,
      slug: `${isSample ? 'sample' : 'real'}-${idx + 1}`,
      name: `${isSample ? 'Sample' : 'Genuine'} ${idx + 1}`,
      tagline: `Product tagline ${idx + 1}.`,
      description: 'Description used exclusively in local unit tests.',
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
      is_sample: isSample,
    };
  });
}

describe('Page 01 & Homepage real-data filtering, categories, and promo placement', () => {
  it('excludes sample products from genuine catalog/categories and caps categories at six', () => {
    const mixed = [...products, ...makeProducts(10, false)];
    const catalog = buildHomepageCatalog(mixed, parseFilters({}));
    expect(catalog.products.every(p => !p.is_sample)).toBe(true);
    expect(catalog.products).toHaveLength(10);
    expect(catalog.populatedCategories).toHaveLength(6);
    expect(catalog.populatedCategories.every(entry => entry.count > 0)).toBe(true);

    // Sample-only input produces zero genuine items and zero populated categories
    expect(buildHomepageCatalog(products, parseFilters({}))).toEqual({
      products: [],
      populatedCategories: [],
    });
  });

  it('places inline directory promotion after 5 genuine products (or after fewer / empty state) without Sample labels', () => {
    // 7 genuine products -> promo strictly after 5th and before 6th, no Sample pill
    const products = makeProducts(7, false);
    products[0] = { ...products[0], is_sponsored: true, weekly_rank: 1 };
    const sevenHtml = renderToStaticMarkup(React.createElement(DiscoveryFeed, { found: products }));
    const promoIdx = sevenHtml.indexOf('class="home-inline-promo"');
    const fifthIdx = sevenHtml.indexOf('Genuine 5');
    const sixthIdx = sevenHtml.indexOf('Genuine 6');
    expect(promoIdx).toBeGreaterThan(fifthIdx);
    expect(sixthIdx).toBeGreaterThan(promoIdx);
    expect(sevenHtml.match(/class="launch-row product-card"/g)).toHaveLength(7);
    expect(sevenHtml.match(/Get discovered beyond SubmitFarm/g)).toHaveLength(1);
    expect(sevenHtml).not.toContain('<span><svg');
    expect(sevenHtml).not.toContain('>Sample<');
    expect(sevenHtml).not.toContain('is-sponsored');
    expect(sevenHtml).not.toContain('>Sponsored<');
    expect(sevenHtml).toContain('aria-label="Rank 1"');

    // Short list (<5 products) -> promo strictly after all 3 products
    const threeHtml = renderToStaticMarkup(React.createElement(DiscoveryFeed, { found: makeProducts(3, false) }));
    expect(threeHtml.indexOf('class="home-inline-promo"')).toBeGreaterThan(threeHtml.indexOf('Genuine 3'));
    expect(threeHtml.match(/class="launch-row product-card"/g)).toHaveLength(3);
    expect(threeHtml.match(/Get discovered beyond SubmitFarm/g)).toHaveLength(1);

    // Empty list -> honest empty state + promo
    const emptyHtml = renderToStaticMarkup(React.createElement(DiscoveryFeed, { found: [] }));
    expect(emptyHtml).toContain('No launches this week yet.');
    expect(emptyHtml).not.toContain('No sample products');
    expect(emptyHtml).toContain('Get discovered beyond SubmitFarm');
    expect(emptyHtml.match(/class="launch-row product-card"/g)).toBeNull();
  });

  it('renders honest empty state inside CompactCategoriesCard when no populated categories exist', () => {
    const emptyCatsHtml = renderToStaticMarkup(React.createElement(CompactCategoriesCard, { populated: [] }));
    expect(emptyCatsHtml).toContain('No populated categories are available right now.');
    expect(emptyCatsHtml).toContain('href="/categories"');
  });
});

describe('Homepage SSR structure, real-data isolation, sorting, and Markdown parity', () => {
  it('renders approved headline, founding-phase copy, honest empty board without fictional samples, and unique URL inputs', async () => {
    const html = renderToStaticMarkup(await Home({ searchParams: Promise.resolve({}) }));

    // Approved hero & supporting copy
    expect(html).toContain('Launch your product.');
    expect(html).toContain('Get discovered.');
    expect(html).toContain('Paste your website to build a launch page.');
    expect(html).toContain('Your first product can launch for free once approved.');
    expect(html).toContain('no feedback credits are required.');
    expect(html).toContain('aria-label="Product discovery"');

    // Permanent real-data rule: zero sample products, sample notices, or fake weekly winners
    expect(html).not.toContain('Sample catalog');
    expect(html).not.toContain('Margin');
    expect(html).not.toContain('Patchwork');
    expect(html).toContain('No launches this week yet.');
    expect(html).not.toContain('Last week’s top launches');

    // Consolidated directory promotion destinations
    expect(html).toContain('Get discovered beyond SubmitFarm');
    expect(html).toContain('href="/directories"');
    expect(html).toContain('href="/mcp"');
    expect(html).toContain('Explore directories');
    expect(html).toContain('Directory MCP');

    // Empty categories notice & /categories link when zero genuine products exist
    expect(html).toContain('View all categories');
    expect(html).toContain('No populated categories are available right now.');

    // Numbered How it works (01-03) + Why launch on SubmitFarm? (4 benefits)
    expect(html).toContain('How it works');
    expect(html).toContain('01');
    expect(html).toContain('Prepare your product');
    expect(html).toContain('02');
    expect(html).toContain('Submit for review');
    expect(html).toContain('03');
    expect(html).toContain('Get ready to launch');
    expect(html).toContain('your product goes live when its week starts');
    expect(html).toContain('Why launch on SubmitFarm?');
    expect(html).toContain('A permanent product page');
    expect(html).toContain('Useful feedback');
    expect(html).toContain('Search-friendly discovery');
    expect(html).toContain('Directory automation');

    // Bottom CTA copy
    expect(html).toContain('Your launch starts with a product URL.');
    expect(html).toContain('Review your draft before you book a launch.');

    // Two independent LaunchUrlForm inputs with distinct IDs
    const inputIds = [...html.matchAll(/<input id="([^"]+)"[^>]*name="url"/g)].map(m => m[1]);
    expect(inputIds).toHaveLength(2);
    expect(new Set(inputIds).size).toBe(2);
  });

  it('sorts genuine products properly while excluding sample items', () => {
    const genuine = makeProducts(6, false);
    const mixed = [...products, ...genuine];
    const mostTested = filterGenuineProducts(mixed, parseFilters({ sort: 'most-tested' }));
    expect(mostTested[0].slug).toBe('real-6');
    expect(mostTested[5].slug).toBe('real-1');
    expect(mostTested.some(p => p.is_sample)).toBe(false);
  });

  it('maintains HTML and Markdown parity on / and /index.md without Build preview or sample products', async () => {
    const homeMd = markdownFor('/');
    expect(homeMd).toContain('# SubmitFarm — Launch your product. Get discovered.');
    expect(homeMd).not.toContain('Build preview');
    expect(homeMd).not.toContain('## Sample products');
    expect(homeMd).not.toContain('Margin');
    expect(homeMd).toContain('No launches this week yet.');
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

    const res = await getMarkdown(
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

  it('changes the current launch week at Monday midnight UTC', () => {
    expect(currentLaunchWeekStart(new Date('2026-12-13T23:59:59.999Z'))).toBe('2026-12-07');
    expect(currentLaunchWeekStart(new Date('2026-12-14T00:00:00.000Z'))).toBe('2026-12-14');
  });

  it('counts toward the next opening and switches to the closing deadline after launches go live', () => {
    const boundary = Date.parse('2026-12-14T00:00:00Z');
    expect(boardVotingWindow('2026-12-07', false, boundary - 1000)).toEqual({
      phase: 'upcoming', week: '2026-12-14', target: boundary,
    });
    expect(boardVotingWindow('2026-12-07', true, boundary).phase).toBe('closed');
    expect(boardVotingWindow('2026-12-14', false, boundary).phase).toBe('opening');
    expect(boardVotingWindow('2026-12-14', true, boundary)).toEqual({
      phase: 'live', week: '2026-12-14', target: Date.parse('2026-12-21T00:00:00Z'),
    });
    expect(formatVotingCountdown(49 * 60 * 60 * 1000)).toBe('2d 1h');
  });

  it('shows all published launches in All Products and only this week’s launches on the HTML and Markdown board', async () => {
    const activeWeek = currentLaunchWeekStart();
    const previousMonday = new Date(activeWeek + 'T00:00:00Z');
    previousMonday.setUTCDate(previousMonday.getUTCDate() - 7);
    const previousWeek = previousMonday.toISOString().slice(0, 10);
    const fixtures = [
      { slug: 'zipora', name: 'ZIPora', status: 'published', launch_week_start: activeWeek },
      { slug: 'obs', name: 'OBS Studio', status: 'published', launch_week_start: activeWeek },
      { slug: 'calcom', name: 'Cal.com', status: 'published', launch_week_start: previousWeek },
      { slug: 'anytype', name: 'Anytype', status: 'approved', launch_week_start: activeWeek },
    ];
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://test-project.supabase.co');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test');
    vi.stubGlobal('fetch', async (input: string | URL, init?: RequestInit) => {
      const url = new URL(input);
      const query = url.searchParams;
      if (url.pathname.endsWith('/rpc/read_closed_launch_weeks')) {
        return Response.json([{ week_start: previousWeek }]);
      }
      if (url.pathname.endsWith('/rpc/read_weekly_launch_votes')) {
        const requestedWeek = JSON.parse(String(init?.body ?? '{}')).p_week_start;
        return Response.json(requestedWeek === previousWeek
          ? [{ product_id: 'calcom', slug: 'calcom', name: 'Cal.com', vote_count: 4, rank_order: 1 }]
          : [
            { product_id: 'obs', slug: 'obs', name: 'OBS Studio', vote_count: 3, rank_order: 1 },
            { product_id: 'zipora', slug: 'zipora', name: 'ZIPora', vote_count: 1, rank_order: 2 },
          ]);
      }
      return Response.json(fixtures.filter(product =>
        query.get('status') === `eq.${product.status}`
        && (!query.has('launch_week_start') || query.get('launch_week_start') === `eq.${product.launch_week_start}`)
      ).map(product => ({
        id: product.slug,
        ...product,
        website_url: `https://${product.slug}.example.com`,
        tagline: 'Software for makers',
        description: 'Public listing fixture.',
        pricing: 'Free',
        platform: 'Web',
        completed_test_count: 0,
        outbound_click_count: 0,
        published_at: product.launch_week_start + 'T00:00:00Z',
        is_sample: false,
      })));
    });

    try {
      const html = renderToStaticMarkup(await Home({ searchParams: Promise.resolve({}) }));
      const md = await (await getMarkdown(new NextRequest('http://localhost:3000/api/markdown?path=/'))).text();
      const catalog = renderToStaticMarkup(await Catalog({ filters: parseFilters({}) }));
      for (const output of [html, md, catalog]) {
        expect(output).toContain('/products/zipora');
        expect(output).toContain('/products/obs');
        expect(output).not.toContain('/products/anytype');
      }
      const boardHtml = html.slice(html.indexOf('class="home-board-column"'), html.indexOf('class="reference-rail"'));
      const [boardMarkdown, previousWeekMarkdown] = md.split('## Last week’s top launches');
      expect(boardHtml).not.toContain('/products/calcom');
      expect(boardMarkdown).not.toContain('/products/calcom');
      expect(html).toContain('Last week’s top launches');
      expect(previousWeekMarkdown).toContain('1. [Cal.com](/products/calcom)');
      expect(previousWeekMarkdown).toContain(`[Full results](/weeks/${previousWeek})`);
      expect(catalog).toContain('/products/calcom');
      expect(html.indexOf('/products/obs')).toBeLessThan(html.indexOf('/products/zipora'));
      expect(html).toContain('Sign in to upvote ZIPora');
      expect(html).toContain('Voting closes in');
      expect(md).toContain('3 weekly votes');
      expect(md).toContain('Voting closes at');
      const allHtml = renderToStaticMarkup(await Home({ searchParams: Promise.resolve({ view: 'all' }) }));
      const allMd = await (await getMarkdown(new NextRequest('http://localhost:3000/api/markdown?path=/&view=all'))).text();
      expect(allHtml.indexOf('/products/calcom')).toBeLessThan(allHtml.indexOf('/products/obs'));
      expect(allHtml).not.toContain('Sign in to upvote ZIPora');
      expect(allMd).toContain('1. [Cal.com](/products/calcom) · 4 votes');
      const archiveHtml = renderToStaticMarkup(await WeekResultsPage({ params: Promise.resolve({ week: previousWeek }) }));
      const archiveMd = await (await getMarkdown(new NextRequest(`http://localhost:3000/api/markdown?path=/weeks/${previousWeek}`))).text();
      expect(archiveHtml).toContain('/products/calcom');
      expect(archiveMd).toContain('1. [Cal.com](/products/calcom) · 4 votes');
    } finally {
      vi.unstubAllGlobals();
      vi.unstubAllEnvs();
    }
  });
});
