import { beforeEach, describe, expect, it, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { accountDraftData } from '@/lib/account-drafts';
import { normalizeInputUrl, parseWizardRecoveryState } from '@/lib/drafts';

(globalThis as unknown as { React: typeof React }).React = React;

describe('Phase 1 submission schema and recovery helpers', () => {
  it('normalizes bare domains while preserving valid HTTP(S) URLs', () => {
    expect(normalizeInputUrl('yourproduct.com')).toBe('https://yourproduct.com');
    expect(normalizeInputUrl('https://zipora.online/tools')).toBe('https://zipora.online/tools');
    expect(normalizeInputUrl('not a url')).toBe('not a url');
  });

  it('retains the 120-character tagline limit and introduces no duplicate tagline field', () => {
    expect(Object.keys(accountDraftData.shape).filter(k => k.toLowerCase().includes('tagline'))).toEqual(['tagline']);
    expect(Object.keys(accountDraftData.shape).sort()).toEqual([
      'alternatives',
      'audience',
      'categories',
      'category',
      'description',
      'launchComment',
      'name',
      'platforms',
      'pricing',
      'slug',
      'socialLinks',
      'tagline',
      'technologies',
      'website',
    ]);

    const base = {
      website: 'https://example.com',
      name: 'Example Tool',
      description: 'A clear description with at least twenty characters.',
      category: 'productivity',
      pricing: 'Free',
    };

    expect(accountDraftData.safeParse({ ...base, tagline: 'a'.repeat(120) }).success).toBe(true);
    expect(accountDraftData.safeParse({ ...base, tagline: 'a'.repeat(121) }).success).toBe(false);
  });

  it('validates wizard recovery snapshots cleanly without storing secrets', () => {
    const valid = parseWizardRecoveryState({
      entered: true,
      step: 3,
      website: 'https://example.com',
      inferred: { name: true, tagline: false },
      updatedAt: '2026-12-07T12:00:00Z',
    });
    expect(valid).toEqual({
      entered: true,
      step: 3,
      website: 'https://example.com',
      inferred: { name: true, tagline: false },
      updatedAt: '2026-12-07T12:00:00Z',
    });
    const validWithSteps = parseWizardRecoveryState({
      entered: true,
      step: 1,
      website: 'https://example.com',
      inferred: { name: true },
      validatedSteps: { product: true, details: false },
      updatedAt: '2026-12-07T12:00:00Z',
    });
    expect(validWithSteps?.validatedSteps).toEqual({ product: true, details: false });
    expect(parseWizardRecoveryState({ entered: true, step: 5, website: 'https://example.com', updatedAt: '' })).toBeNull();
    expect(parseWizardRecoveryState({ entered: 'yes', step: 1, website: '', updatedAt: '' })).toBeNull();
  });
});

describe('/submit server continuation and signed-out header navigation', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('exposes URL-first entry and owned draft continuation without auto-opening a draft', async () => {
    const draftA = {
      id: '11111111-1111-4111-8111-111111111111',
      data: {
        website: 'https://alpha.example.com',
        name: 'Alpha App',
        tagline: 'Alpha tagline for testing',
        description: 'Alpha description with at least twenty characters.',
        category: 'productivity',
        pricing: 'Free' as const,
      },
      revision: 2,
      updated_at: '2026-12-07T10:00:00Z',
    };
    const draftB = {
      id: '22222222-2222-4222-8222-222222222222',
      data: {
        website: 'https://beta.example.com',
        name: 'Beta Tool',
        tagline: 'Beta tagline for testing',
        description: 'Beta description with at least twenty characters.',
        category: 'developer-tools',
        pricing: 'Paid' as const,
      },
      revision: 1,
      updated_at: '2026-12-06T10:00:00Z',
    };

    vi.doMock('@/lib/auth/account', () => ({
      verifiedSession: vi.fn(async () => ({ userId: 'user_a', getToken: async () => 'jwt' })),
      readAccount: vi.fn(async () => ({
        state: 'ready',
        isAdmin: false,
        profile: { id: 'prof-1', handle: 'maker-a', display_name: 'Maker A' },
      })),
    }));

    const from = vi.fn(() => ({
      select: () => ({
        eq: (_column: string, draftId: string) => ({
          eq: (_ownerColumn: string, makerId: string) => ({
            maybeSingle: async () => ({
              data: makerId === 'prof-1' ? [draftA, draftB].find(row => row.id === draftId) ?? null : null,
              error: null,
            }),
          }),
        }),
      }),
    }));
    vi.doMock('@/lib/supabase/server', () => ({
      createUserDatabase: vi.fn(() => ({ from })),
    }));

    const { default: SubmitPage } = await import('@/app/submit/page');

    // Fresh visits show URL entry without querying or rendering the account's saved drafts.
    const freshHtml = renderToStaticMarkup(await SubmitPage({ searchParams: Promise.resolve({}) }));
    expect(freshHtml).toContain('Paste your website.');
    expect(freshHtml).not.toContain('Continue an existing account draft');
    expect(freshHtml).not.toContain('Alpha App');
    expect(freshHtml).not.toContain('Beta Tool');
    expect(freshHtml).not.toContain('Manage all drafts in dashboard');
    expect(freshHtml).not.toContain('wizard-step1-panel');
    expect(from).not.toHaveBeenCalled();

    // Explicit draft selection: opens that specific draft in Step 1 of the wizard
    const resumeHtml = renderToStaticMarkup(
      await SubmitPage({ searchParams: Promise.resolve({ draft: draftB.id }) }),
    );
    expect(resumeHtml).toContain('Website details for beta.example.com');
    expect(resumeHtml).toContain('Beta Tool');

    // Unowned / unknown draft UUID: never opens or leaks; falls back cleanly to URL-first entry
    const unknownHtml = renderToStaticMarkup(
      await SubmitPage({ searchParams: Promise.resolve({ draft: '99999999-9999-4999-8999-999999999999' }) }),
    );
    expect(unknownHtml).toContain('Paste your website.');
    expect(unknownHtml).not.toContain('wizard-step1-panel');
  }, 15000);

  it('exposes pathname-aware active nav, visible Sign in beside Launch, and zero retired portfolio links', async () => {
    let mockedPath = '/products';
    vi.doMock('next/navigation', () => ({
      usePathname: () => mockedPath,
      useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
    }));
    vi.doMock('@clerk/nextjs', () => ({
      useUser: () => ({ isLoaded: false, isSignedIn: false }),
      useClerk: () => ({ signOut: vi.fn() }),
    }));

    const { SiteHeader } = await import('@/components/site-shell');

    const productsHtml = renderToStaticMarkup(React.createElement(SiteHeader, { authEnabled: true }));
    expect(productsHtml).toContain('href="/submit">Launch</a>');
    expect(productsHtml).toContain('href="/signin">Sign in</a>');
    expect(productsHtml).toContain('class="nav-link is-active" aria-current="page" href="/products"');
    expect(productsHtml).not.toMatch(/<a[^>]*is-active[^>]*href="\/"/);
    expect(productsHtml).not.toContain('Checking session');
    expect(productsHtml).not.toContain('/portfolios');
    expect(productsHtml).not.toContain('id="mobile-nav-drawer"');

    mockedPath = '/products/margin';
    const detailHtml = renderToStaticMarkup(React.createElement(SiteHeader, { authEnabled: false }));
    expect(detailHtml).toContain('class="nav-link is-section" href="/products"');
    expect(detailHtml).not.toMatch(/<a[^>]*is-active[^>]*href="\/"/);
  });

  it('aligns homepage, how-it-works, pricing, and Markdown twins with founding-phase copy', async () => {
    const { markdownFor } = await import('@/lib/markdown');
    const { contentPages } = await import('@/lib/content');

    expect(contentPages['how-it-works'].sections[1].paragraphs[0]).toBe(
      'Prepare your product and submit it for review. During the founding phase, no feedback credits are required.',
    );
    expect(markdownFor('/')).toContain(
      'Launch your first product for free during our founding phase. Product approval is required, but feedback credits are not.',
    );
    expect(markdownFor('/products')).toContain('Explore products launched on SubmitFarm and the makers behind them. Search by name or filter by category and pricing.');
    expect(markdownFor('/pricing')).toContain(
      'Launch your first product for free during our founding phase. Product approval is required, but feedback credits are not.',
    );
  });

  it('renders ProductDraftForm wizard without booking, payment, or auto-publish controls', async () => {
    const { ProductDraftForm } = await import('@/components/product-draft-form');

    const signedOutHtml = renderToStaticMarkup(
      React.createElement(ProductDraftForm, {
        account: false,
        initialWebsite: 'https://example.com',
      }),
    );
    expect(signedOutHtml).toContain('Paste your website.');
    expect(signedOutHtml).toContain('https://example.com');
    expect(signedOutHtml).toContain('Product website URL');
    expect(signedOutHtml).toContain('Prepare product');
    expect(signedOutHtml).not.toContain('Step 1 of 4');
    expect(signedOutHtml).not.toContain('5-second');
    expect(signedOutHtml).not.toContain('Book week');
    expect(signedOutHtml).not.toContain('Checkout');

    const { LaunchUrlForm } = await import('@/components/launch-url-form');
    const homeFormHtml = renderToStaticMarkup(React.createElement(LaunchUrlForm));
    expect(homeFormHtml).toContain('action="/submit"');
    expect(homeFormHtml).toContain('Prepare a launch');

    const signedInHtml = renderToStaticMarkup(
      React.createElement(ProductDraftForm, {
        account: true,
        initialDraft: {
          id: '11111111-1111-4111-8111-111111111111',
          data: {
            website: 'https://first.example.com',
            name: 'Draft One',
            tagline: 'First tagline',
            description: 'A long enough product description for unit testing.',
            category: 'productivity',
            pricing: 'Free',
          },
          revision: 1,
          updated_at: '2026-12-06T00:00:00.000Z',
        },
      }),
    );
    expect(signedInHtml).toContain('first.example.com');
    expect(signedInHtml).toContain('Website details for first.example.com');
    expect(signedInHtml).toContain('Change');
    expect(signedInHtml).toContain('Screenshots');
    expect(signedInHtml).toContain('0 of 4');
    expect(signedInHtml).toContain('Add images');
    expect(signedInHtml).toContain('Continue');
    expect(signedInHtml).toContain('Private preview');
    expect(signedInHtml).toContain('Unpublished');
    expect(signedInHtml).not.toContain('Book week');
    expect(signedInHtml).not.toContain('Checkout');
    expect(signedInHtml).not.toContain('Publish now');
  });

  it('searches and resolves maintained simple-icons brand logos across frameworks, languages, databases, and hosting', async () => {
    const { searchTechnologies, resolveTechnologyIcons } = await import('@/lib/technologies');
    const defaults = searchTechnologies('', 40);
    expect(defaults.length).toBeGreaterThanOrEqual(20);
    const fastapi = searchTechnologies('fastapi', 10);
    expect(fastapi.some(item => item.slug === 'fastapi' && item.path.length > 10)).toBe(true);
    const fly = searchTechnologies('fly.io', 10);
    expect(fly.some(item => item.slug === 'flydotio')).toBe(true);
    const resolved = resolveTechnologyIcons(['Next.js', 'Supabase', 'Stripe', 'PostgreSQL']);
    expect(resolved['next.js']?.slug).toBe('nextdotjs');
    expect(resolved.supabase?.slug).toBe('supabase');
    expect(resolved.stripe?.slug).toBe('stripe');
    expect(resolved.postgresql?.slug).toBe('postgresql');
  });
});
