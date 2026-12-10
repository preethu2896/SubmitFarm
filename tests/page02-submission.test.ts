import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { accountDraftData, normalizeAccountDraftData } from '@/lib/account-drafts';
import {
  normalizeTechnologyList,
  parseDraft,
  validateSocialUrl,
  type ProductDraft,
} from '@/lib/drafts';
import {
  RESERVED_PRODUCT_SLUGS,
  allocateUniqueSlug,
  isReservedProductSlug,
  normalizeProductSlug,
  validateProductSlug,
} from '@/lib/products/canonical-url';

(globalThis as unknown as { React: typeof React }).React = React;

const BASE_VALID = {
  website: 'https://example.com',
  name: 'FocusPad',
  tagline: 'A focused workspace for daily launches.',
  description: 'FocusPad helps independent makers plan releases with zero noise.',
  category: 'productivity',
  categories: ['productivity', 'developer-tools', 'design'],
  pricing: 'Freemium' as const,
  technologies: ['Next.js', 'TypeScript', 'PostgreSQL'],
  socialLinks: {
    github: 'https://github.com/acme/focuspad',
    x: 'https://x.com/focuspad',
    threads: 'https://threads.com/@focuspad',
    instagram: 'https://instagram.com/focuspad',
    facebook: 'https://facebook.com/focuspad',
    reddit: 'https://reddit.com/r/focuspad',
  },
  platforms: ['Web', 'Mac', 'CLI'] as ('Web' | 'Mac' | 'CLI')[],
  audience: 'Indie makers, small product teams',
  alternatives: 'Notion, Linear',
  slug: 'focuspad-app',
  launchComment: 'Launch offer: early testers get full export features.',
};

describe('Page 02 product metadata, social link, technology, and slug validation', () => {
  it('supports 1 to 3 distinct categories and rejects 0, duplicate, or 4 categories', () => {
    expect(accountDraftData.safeParse({ ...BASE_VALID, categories: ['productivity'] }).success).toBe(true);
    expect(accountDraftData.safeParse({ ...BASE_VALID, categories: ['productivity', 'design'] }).success).toBe(true);
    expect(accountDraftData.safeParse(BASE_VALID).success).toBe(true);

    expect(
      accountDraftData.safeParse({ ...BASE_VALID, category: undefined, categories: [] }).success,
    ).toBe(false);
    expect(
      accountDraftData.safeParse({ ...BASE_VALID, categories: ['productivity', 'productivity'] }).success,
    ).toBe(false);
    expect(
      accountDraftData.safeParse({
        ...BASE_VALID,
        categories: ['productivity', 'design', 'marketing', 'analytics'],
      }).success,
    ).toBe(false);
  });

  it('validates technologies, platforms, audience, alternatives, and launch comment limits', () => {
    expect(normalizeTechnologyList(['React', 'react', '  Node.js  ', ''])).toEqual(['React', 'Node.js']);
    expect(
      accountDraftData.safeParse({
        ...BASE_VALID,
        technologies: Array.from({ length: 13 }, (_, i) => `Tech-${i}`),
      }).success,
    ).toBe(false);
    expect(
      accountDraftData.safeParse({
        ...BASE_VALID,
        technologies: ['Next.js', 'next.js'],
      }).success,
    ).toBe(false);
    expect(
      accountDraftData.safeParse({
        ...BASE_VALID,
        platforms: ['UnknownOS'] as unknown as typeof BASE_VALID.platforms,
      }).success,
    ).toBe(false);
    expect(accountDraftData.safeParse({ ...BASE_VALID, audience: 'a'.repeat(501) }).success).toBe(false);
    expect(accountDraftData.safeParse({ ...BASE_VALID, alternatives: 'a'.repeat(501) }).success).toBe(false);
    expect(accountDraftData.safeParse({ ...BASE_VALID, launchComment: 'a'.repeat(1501) }).success).toBe(false);
  });

  it('validates social URLs per platform host and rejects unsafe schemes or mismatched hosts', () => {
    expect(validateSocialUrl('github', 'https://github.com/org/repo')).toBeNull();
    expect(validateSocialUrl('x', 'https://twitter.com/acme')).toBeNull();
    expect(validateSocialUrl('threads', 'https://threads.net/@acme')).toBeNull();
    expect(validateSocialUrl('reddit', 'https://reddit.com/r/acme')).toBeNull();

    expect(validateSocialUrl('github', 'javascript:alert(1)')).not.toBeNull();
    expect(validateSocialUrl('github', 'https://evilgithub.com/org/repo')).not.toBeNull();
    expect(validateSocialUrl('x', 'https://facebook.com/acme')).not.toBeNull();
    expect(accountDraftData.safeParse({ ...BASE_VALID, socialLinks: { github: 'https://google.com' } }).success).toBe(
      false,
    );
  });

  it('normalizes slugs, blocks reserved slugs, and allocates non-reserved fallbacks', () => {
    expect(normalizeProductSlug('  My Product! v2.0  ')).toBe('my-product-v2-0');
    expect(validateProductSlug('valid-slug-2').valid).toBe(true);
    expect(validateProductSlug('Invalid_Slug').valid).toBe(false);
    expect(validateProductSlug('a').valid).toBe(false);
    expect(isReservedProductSlug('admin')).toBe(true);
    expect(isReservedProductSlug('products')).toBe(true);
    expect(validateProductSlug('admin').reason).toBe('reserved');
    expect(allocateUniqueSlug('admin', new Set())).toBe('admin-product');
  });

  it('preserves backward compatibility when parsing legacy browser drafts and compact account payloads', () => {
    const legacy = parseDraft({
      website: 'https://legacy.example.com',
      name: 'Legacy Tool',
      tagline: 'Old browser draft format',
      description: 'Description long enough for legacy draft tests.',
      category: 'productivity',
      pricing: 'Free',
      savedAt: '2026-12-06T00:00:00Z',
    });
    expect(legacy).not.toBeNull();
    expect(legacy?.categories).toEqual(['productivity']);
    expect(legacy?.platforms).toEqual([]);
    expect(legacy?.technologies).toEqual([]);
    expect(legacy?.launchComment).toBe('');

    const normalized = normalizeAccountDraftData({
      website: 'https://example.com',
      name: 'Compact',
      tagline: 'Compact draft output',
      description: 'Valid long description over twenty chars.',
      category: 'productivity',
      pricing: 'Free',
    });
    expect(normalized).toEqual({
      website: 'https://example.com',
      name: 'Compact',
      tagline: 'Compact draft output',
      description: 'Valid long description over twenty chars.',
      category: 'productivity',
      pricing: 'Free',
    });
  });
});

describe('GET /api/products/slug-check privacy and availability', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('checks reserved slugs, taken slugs without leaking owner/status metadata, and owner bypass only when verified', async () => {
    let existingRow: null | { id: string; maker_id: string } = {
      id: '44444444-4444-4444-8444-444444444444',
      maker_id: 'prof-owner',
    };
    let currentSession: null | { userId: string; getToken: () => Promise<string | null> } = null;
    let currentProfileId = 'prof-other';

    vi.doMock('@/lib/auth/account', () => ({
      verifiedSession: vi.fn(async () => currentSession),
      readAccount: vi.fn(async () => ({ state: 'ready', profile: { id: currentProfileId }, isAdmin: false })),
    }));
    vi.doMock('@/lib/supabase/server', () => ({
      createServiceDatabase: vi.fn(() => ({
        from: () => ({
          select: () => ({
            eq: () => ({
              limit: () => ({
                maybeSingle: async () => ({ data: existingRow, error: null }),
              }),
            }),
          }),
        }),
      })),
    }));

    const { GET } = await import('@/app/api/products/slug-check/route');

    const reservedRes = await GET(new Request('http://localhost:3000/api/products/slug-check?slug=admin'));
    const reservedJson = await reservedRes.json();
    expect(reservedJson).toMatchObject({ valid: false, available: false, reason: 'reserved' });

    const takenRes = await GET(
      new Request(
        'http://localhost:3000/api/products/slug-check?slug=focuspad&productId=44444444-4444-4444-8444-444444444444',
      ),
    );
    const takenJson = await takenRes.json();
    expect(takenJson).toMatchObject({ valid: true, available: false, reason: 'taken' });
    expect(takenJson).not.toHaveProperty('maker_id');
    expect(takenJson).not.toHaveProperty('status');

    // Owned product editing same slug: allowed only when authenticated as actual owner
    currentSession = { userId: 'user_owner', getToken: async () => 'jwt' };
    currentProfileId = 'prof-owner';
    const ownedRes = await GET(
      new Request(
        'http://localhost:3000/api/products/slug-check?slug=focuspad&productId=44444444-4444-4444-8444-444444444444',
      ),
    );
    expect(await ownedRes.json()).toEqual({ slug: 'focuspad', valid: true, available: true });

    existingRow = null;
    const freeRes = await GET(new Request('http://localhost:3000/api/products/slug-check?slug=brand-new-app'));
    expect(await freeRes.json()).toEqual({ slug: 'brand-new-app', valid: true, available: true });
  });
});

describe('POST /api/account/submissions extended Page 02 persistence', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it.each([
    { launchFree: false, flag: null, status: 'pending_review' },
    { launchFree: true, flag: null, status: 'approved' },
    { launchFree: true, flag: 'Review the product website redirect.', status: 'pending_review' },
  ])('preserves submission metadata with launchFree=$launchFree and review status $status', async ({ launchFree, flag, status }) => {
    let submittedRpcArgs: Record<string, unknown> | null = null;
    const review = vi.fn(async () => flag);
    vi.doMock('@/lib/products/founding-free-review', () => ({ foundingFreeReview: review }));

    vi.doMock('@/lib/auth/account', () => ({
      verifiedSession: vi.fn(async () => ({ userId: 'u1', getToken: async () => 'tok' })),
      readAccount: vi.fn(async () => ({ state: 'ready', profile: { id: 'prof-1' }, isAdmin: false })),
    }));
    vi.doMock('@/lib/supabase/server', () => ({
      createUserDatabase: vi.fn(() => ({
        from: (table: string) => {
          if (table === 'account_drafts') {
            return {
              select: () => ({
                eq: () => ({
                  maybeSingle: async () => ({
                    data: { id: '33333333-3333-4333-8333-333333333333', maker_id: 'prof-1', data: BASE_VALID, revision: 1 },
                    error: null,
                  }),
                }),
              }),
            };
          }
          if (table === 'draft_assets') {
            return { select: () => ({ eq: () => ({ order: async () => ({ data: [], error: null }) }) }) };
          }
          throw new Error(`Unexpected user table ${table}`);
        },
      })),
      createServiceDatabase: vi.fn(() => {
        const selectChain = {
          eq: () => selectChain,
          neq: () => selectChain,
          in: () => selectChain,
          ilike: () => selectChain,
          limit: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
        };
        return {
          rpc: (fn: string, params: Record<string, unknown>) => {
            if (fn === 'submit_draft_product') {
              submittedRpcArgs = params;
              return {
                single: async () => ({
                  data: {
                    id: 'prod-99',
                    slug: params.p_slug,
                    name: params.p_name,
                    status: 'draft',
                    canonical_url: params.p_canonical_url,
                  },
                  error: null,
                }),
              };
            }
            expect(fn).toBe(launchFree ? 'finalize_founding_free_launch' : 'finalize_draft_product_submission');
            expect(params).toEqual({
              p_product_id: 'prod-99',
              p_maker_id: 'prof-1',
              p_expected_asset_count: 0,
              ...(launchFree ? {
                p_draft_id: '33333333-3333-4333-8333-333333333333', p_revision: 1, p_flag: flag,
              } : {}),
            });
            return {
              single: async () => ({
                data: {
                  id: 'prod-99',
                  slug: 'focuspad-app',
                  name: 'FocusPad',
                  status,
                  launch_week_start: status === 'approved' ? '2026-12-14' : null,
                  canonical_url: 'example.com',
                },
                error: null,
              }),
            };
          },
          from: (table: string) => {
            if (table === 'products') return { select: () => selectChain };
            throw new Error(`Unexpected service table ${table}`);
          },
        };
      }),
    }));

    const { POST } = await import('@/app/api/account/submissions/route');
    const res = await POST(
      new Request('http://localhost:3000/api/account/submissions', {
        method: 'POST',
        headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' },
        body: JSON.stringify({
          draftId: '33333333-3333-4333-8333-333333333333',
          ...(launchFree ? { launchFree: true, revision: 1 } : {}),
        }),
      }),
    );

    expect(res.status).toBe(201);
    expect((await res.json()).product.status).toBe(status);
    expect(review).toHaveBeenCalledTimes(launchFree ? 1 : 0);
    vi.doUnmock('@/lib/products/founding-free-review');
    expect(submittedRpcArgs).toMatchObject({
      p_slug: 'focuspad-app',
      p_platform: 'Web, Mac, CLI',
      p_platforms: ['Web', 'Mac', 'CLI'],
      p_technologies: ['Next.js', 'TypeScript', 'PostgreSQL'],
      p_audience: 'Indie makers, small product teams',
      p_alternatives: 'Notion, Linear',
      p_categories: ['productivity', 'developer-tools', 'design'],
      p_launch_comment: 'Launch offer: early testers get full export features.',
    });
  });

  it('maps concurrent 23505 slug and source-draft unique violations to 409 conflicts without 500s', async () => {
    let nextDbError: { code: string; message?: string; details?: string } = {
      code: '23505',
      message: 'duplicate key value violates unique constraint "products_slug_key"',
      details: 'Key (slug)=(focuspad-app) already exists.',
    };

    vi.doMock('@/lib/auth/account', () => ({
      verifiedSession: vi.fn(async () => ({ userId: 'u1', getToken: async () => 'tok' })),
      readAccount: vi.fn(async () => ({ state: 'ready', profile: { id: 'prof-1' }, isAdmin: false })),
    }));
    vi.doMock('@/lib/supabase/server', () => ({
      createUserDatabase: vi.fn(() => ({
        from: (table: string) => {
          if (table === 'account_drafts') {
            return {
              select: () => ({
                eq: () => ({
                  maybeSingle: async () => ({
                    data: { id: '33333333-3333-4333-8333-333333333333', maker_id: 'prof-1', data: BASE_VALID },
                    error: null,
                  }),
                }),
              }),
            };
          }
          throw new Error(`Unexpected user table ${table}`);
        },
      })),
      createServiceDatabase: vi.fn(() => {
        const selectChain = {
          eq: () => selectChain,
          neq: () => selectChain,
          in: () => selectChain,
          ilike: () => selectChain,
          limit: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
        };
        return {
          rpc: () => ({ single: async () => ({ data: null, error: nextDbError }) }),
          from: (table: string) => {
            if (table === 'products') return { select: () => selectChain };
            throw new Error(`Unexpected service table ${table}`);
          },
        };
      }),
    }));

    const { POST } = await import('@/app/api/account/submissions/route');
    const makeReq = () =>
      new Request('http://localhost:3000/api/account/submissions', {
        method: 'POST',
        headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' },
        body: JSON.stringify({ draftId: '33333333-3333-4333-8333-333333333333' }),
      });

    const slugRes = await POST(makeReq());
    expect(slugRes.status).toBe(409);
    expect((await slugRes.json()).error).toBe('DUPLICATE_SLUG');

    nextDbError = {
      code: '23505',
      message: 'duplicate key value violates unique constraint "products_active_source_draft_idx"',
      details: 'Key (source_draft_id)=(33333333-3333-4333-8333-333333333333) already exists.',
    };
    const draftRes = await POST(makeReq());
    expect(draftRes.status).toBe(409);
    expect((await draftRes.json()).error).toBe('DRAFT_ALREADY_SUBMITTED');
  });
});

describe('SQL reserved slug parity and worst-case Unicode byte limits', () => {
  it('keeps products_slug_not_reserved in migration 009 synchronized with RESERVED_PRODUCT_SLUGS', async () => {
    const sql = await readFile('supabase/migrations/202612090009_page_02_product_metadata.sql', 'utf8');
    const blockMatch = sql.match(/products_slug_not_reserved[\s\S]*?array\[([\s\S]*?)\]::text\[\]/);
    expect(blockMatch).not.toBeNull();
    const sqlSlugs = new Set(Array.from(blockMatch![1].matchAll(/'([^']+)'/g), m => m[1]));
    expect(sqlSlugs).toEqual(RESERVED_PRODUCT_SLUGS);
  });

  it('fits worst-case multi-script Unicode + JSON-escaped Page 02 payloads within 31,000 Zod bytes and 32,768 DB bytes', async () => {
    const unit = [...'ह漢🚀"\\']; // Multi-byte Devanagari + CJK + 4-byte emoji + escaped quote & backslash
    const repeatTo = (maxUtf16Len: number) => {
      let out = '';
      let i = 0;
      while (true) {
        const ch = unit[i % unit.length];
        if (out.length + ch.length > maxUtf16Len) break;
        out += ch;
        i += 1;
      }
      return out.trim();
    };

    const maxPayload = {
      website: `https://example.com/${'a'.repeat(2028)}`.slice(0, 2048),
      name: repeatTo(60),
      tagline: repeatTo(120),
      description: repeatTo(2000),
      category: 'developer-tools',
      categories: ['developer-tools', 'productivity', 'analytics'],
      pricing: 'Open source' as const,
      technologies: Array.from({ length: 12 }, (_, i) => `${i.toString(36)}-${repeatTo(38)}`),
      socialLinks: {
        github: `https://github.com/${'a'.repeat(280)}`.slice(0, 300),
        x: `https://x.com/${'b'.repeat(285)}`.slice(0, 300),
        threads: `https://threads.com/@${'c'.repeat(278)}`.slice(0, 300),
        instagram: `https://instagram.com/${'d'.repeat(275)}`.slice(0, 300),
        facebook: `https://facebook.com/${'e'.repeat(276)}`.slice(0, 300),
        reddit: `https://reddit.com/r/${'f'.repeat(276)}`.slice(0, 300),
      },
      platforms: [
        'Web',
        'iOS',
        'Android',
        'Mac',
        'Windows',
        'Linux',
        'Chrome extension',
        'API',
        'CLI',
      ] as const,
      audience: repeatTo(500),
      alternatives: repeatTo(500),
      slug: 'u'.repeat(100),
      launchComment: repeatTo(1500),
    };

    const parsed = accountDraftData.parse(maxPayload);
    const normalized = normalizeAccountDraftData(parsed);
    const normalizedBytes = Buffer.byteLength(JSON.stringify(normalized), 'utf8');
    const requestBytes = Buffer.byteLength(
      JSON.stringify({ id: '33333333-3333-4333-8333-333333333333', revision: 12, data: normalized }),
      'utf8',
    );
    const socialBytes = Buffer.byteLength(JSON.stringify(normalized.socialLinks), 'utf8');

    // Also measure theoretical pure 3-byte CJK/Hindi maximum (3 UTF-8 bytes per UTF-16 code unit)
    const pure3Byte = {
      ...normalized,
      name: 'ह'.repeat(60),
      tagline: '漢'.repeat(120),
      description: 'ह'.repeat(2000),
      technologies: Array.from({ length: 12 }, (_, i) => `${i.toString(36)}${'漢'.repeat(39)}`),
      audience: 'ह'.repeat(500),
      alternatives: '漢'.repeat(500),
      launchComment: 'ह'.repeat(1500),
    };
    expect(accountDraftData.safeParse(pure3Byte).success).toBe(true);
    const pure3Bytes = Buffer.byteLength(JSON.stringify(pure3Byte), 'utf8');

    expect(normalizedBytes).toBeLessThanOrEqual(31_000);
    expect(pure3Bytes).toBeLessThanOrEqual(31_000);
    expect(requestBytes).toBeLessThanOrEqual(36_000);
    expect(socialBytes).toBeLessThanOrEqual(8_192);

    const db = await PGlite.create();
    try {
      const res = await db.query<{ draft_bytes: number; pure3_bytes: number; social_bytes: number }>(
        'select octet_length($1::jsonb::text)::integer as draft_bytes, octet_length($2::jsonb::text)::integer as pure3_bytes, octet_length($3::jsonb::text)::integer as social_bytes',
        [JSON.stringify(normalized), JSON.stringify(pure3Byte), JSON.stringify(normalized.socialLinks)],
      );
      expect(res.rows[0].draft_bytes).toBeLessThanOrEqual(32_768);
      expect(res.rows[0].pure3_bytes).toBeLessThanOrEqual(32_768);
      expect(res.rows[0].social_bytes).toBeLessThanOrEqual(8_192);
    } finally {
      await db.close();
    }
  }, 30_000);
});

describe('ProductListingPreview truthful unpublished rendering', () => {
  it('renders live edits cleanly without fabricated votes, rankings, or awards', async () => {
    const { ProductListingPreview } = await import('@/components/submit/listing-preview');
    const draft: ProductDraft = {
      website: 'https://focuspad.example.com',
      name: 'FocusPad',
      tagline: 'A calmer launch pad.',
      description: 'FocusPad helps independent teams prepare clear product pages.',
      category: 'productivity',
      categories: ['productivity', 'design'],
      pricing: 'Freemium',
      technologies: ['Next.js', 'Supabase'],
      socialLinks: { github: 'https://github.com/acme/focuspad' },
      platforms: ['Web', 'Mac'],
      audience: 'Indie makers',
      alternatives: 'Notion',
      slug: 'focuspad',
      launchComment: 'Thanks for testing FocusPad!',
      savedAt: '',
    };
    const html = renderToStaticMarkup(React.createElement(ProductListingPreview, { draft, variant: 'expanded' }));
    expect(html).toContain('Private preview');
    expect(html).toContain('FocusPad');
    expect(html).toContain('Productivity');
    expect(html).toContain('Design');
    expect(html).toContain('Next.js');
    expect(html).toContain('/products/focuspad');
    expect(html).toContain('Thanks for testing FocusPad!');
    expect(html).not.toContain('Upvote');
    expect(html).not.toContain('Award');
  });
});

describe('Admin moderation Page 02 metadata schema integration', () => {
  it('validates moderation edit commands carrying multi-category, platforms, technologies, social links, alternatives, and launch comment', async () => {
    const { adminModerationCommandSchema } = await import('@/lib/products/moderation');
    const parsed = adminModerationCommandSchema.safeParse({
      command: 'edit',
      productId: '44444444-4444-4444-8444-444444444444',
      data: {
        name: BASE_VALID.name,
        tagline: BASE_VALID.tagline,
        description: BASE_VALID.description,
        websiteUrl: BASE_VALID.website,
        category: BASE_VALID.category,
        categories: BASE_VALID.categories,
        pricing: BASE_VALID.pricing,
        platform: 'Web, Mac, CLI',
        platforms: BASE_VALID.platforms,
        technologies: BASE_VALID.technologies,
        socialLinks: BASE_VALID.socialLinks,
        audience: BASE_VALID.audience,
        alternatives: BASE_VALID.alternatives,
        launchComment: BASE_VALID.launchComment,
        features: [],
      },
      internalNote: 'Verified extended Page 02 metadata cleanly.',
    });
    expect(parsed.success).toBe(true);
  });
});

describe('RPC route authorization, permitted state transitions, and asset transfer recovery', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('enforces auth, blocked status, ownership, and permitted states before calling service RPCs', async () => {
    let signedIn = false;
    let accountState: 'ready' | 'blocked' | 'needs-profile' = 'ready';
    let isAdmin = false;
    let ownerProductRow: { id: string; maker_id: string; status: string; slug: string } | null = null;
    let serviceProductStatus = 'pending_review';
    const calledRpcs: Array<{ fn: string; params: Record<string, unknown> }> = [];

    vi.doMock('@/lib/auth/account', () => ({
      verifiedSession: vi.fn(async () => (signedIn ? { userId: 'u1', getToken: async () => 'tok' } : null)),
      readAccount: vi.fn(async () => ({
        state: accountState,
        isAdmin,
        profile: accountState === 'ready' ? { id: '11111111-1111-4111-8111-111111111111' } : null,
      })),
    }));

    vi.doMock('@/lib/supabase/server', () => ({
      createUserDatabase: vi.fn(() => ({
        from: (table: string) => {
          if (table === 'products') {
            return {
              select: () => ({
                eq: () => ({
                  eq: () => ({
                    maybeSingle: async () => ({ data: ownerProductRow, error: null }),
                  }),
                }),
              }),
            };
          }
          return {};
        },
      })),
      createServiceDatabase: vi.fn(() => {
        const emptySelect = {
          eq: () => emptySelect,
          neq: () => emptySelect,
          in: () => emptySelect,
          limit: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
        };
        return {
          rpc: (fn: string, params: Record<string, unknown>) => {
            calledRpcs.push({ fn, params });
            return {
              single: async () => ({
                data: {
                  id: params.p_product_id,
                  name: params.p_name,
                  tagline: params.p_tagline,
                  description: params.p_description,
                  website_url: params.p_website_url,
                  canonical_url: params.p_canonical_url,
                  pricing: params.p_pricing,
                  platform: params.p_platform,
                  platforms: params.p_platforms ?? [],
                  technologies: params.p_technologies ?? [],
                  social_links: params.p_social_links ?? {},
                  audience: params.p_audience ?? '',
                  alternatives: params.p_alternatives ?? '',
                  launch_comment: params.p_launch_comment ?? '',
                  features: params.p_features ?? [],
                  status: 'pending_review',
                },
                error: null,
              }),
              maybeSingle: async () => ({ data: null, error: null }),
            };
          },
          from: (table: string) => {
            if (table === 'products') {
              return {
                select: () => ({
                  ...emptySelect,
                  eq: () => ({
                    ...emptySelect,
                    maybeSingle: async () => ({
                      data: {
                        id: '44444444-4444-4444-8444-444444444444',
                        maker_id: '11111111-1111-4111-8111-111111111111',
                        status: serviceProductStatus,
                        canonical_url: 'example.com',
                        website_url: 'https://example.com',
                      },
                      error: null,
                    }),
                  }),
                }),
              };
            }
            return {};
          },
        };
      }),
    }));

    const { POST: submitPost } = await import('@/app/api/account/submissions/route');
    const { POST: adminPost } = await import('@/app/api/admin/moderation/route');

    const resubmitBody = { productId: '44444444-4444-4444-8444-444444444444', data: BASE_VALID };
    const reqSubmit = () =>
      new Request('http://localhost:3000/api/account/submissions', {
        method: 'POST',
        headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' },
        body: JSON.stringify(resubmitBody),
      });

    // Unauthenticated & blocked denials before any RPC
    expect((await submitPost(reqSubmit())).status).toBe(401);
    signedIn = true;
    accountState = 'blocked';
    const blockedRes = await submitPost(reqSubmit());
    expect(blockedRes.status).toBe(403);
    expect((await blockedRes.json()).error).toBe('ACCOUNT_DISABLED');

    // Non-owner or missing product denied 404 before any RPC
    accountState = 'ready';
    ownerProductRow = null;
    expect((await submitPost(reqSubmit())).status).toBe(404);

    // Locked product statuses denied 409 before resubmit RPC
    for (const lockedStatus of ['pending_review', 'approved', 'published', 'hidden']) {
      ownerProductRow = {
        id: '44444444-4444-4444-8444-444444444444',
        maker_id: '11111111-1111-4111-8111-111111111111',
        status: lockedStatus,
        slug: 'focuspad-app',
      };
      const lockedRes = await submitPost(reqSubmit());
      expect(lockedRes.status).toBe(409);
      expect((await lockedRes.json()).error).toBe('PRODUCT_LOCKED');
    }
    expect(calledRpcs).toHaveLength(0);

    // Admin edit boundary: non-admin denied 403, server-verified admin invokes admin_edit_product_revision RPC
    const editCmd = {
      command: 'edit',
      productId: '44444444-4444-4444-8444-444444444444',
      data: {
        name: BASE_VALID.name,
        tagline: BASE_VALID.tagline,
        description: BASE_VALID.description,
        websiteUrl: BASE_VALID.website,
        category: BASE_VALID.category,
        categories: BASE_VALID.categories,
        pricing: BASE_VALID.pricing,
        platform: 'Web, Mac, CLI',
        platforms: BASE_VALID.platforms,
        technologies: BASE_VALID.technologies,
        socialLinks: BASE_VALID.socialLinks,
        audience: BASE_VALID.audience,
        alternatives: BASE_VALID.alternatives,
        launchComment: BASE_VALID.launchComment,
        features: [],
      },
      internalNote: 'Verified audit note.',
    };
    const reqAdmin = () =>
      new Request('http://localhost:3000/api/admin/moderation', {
        method: 'POST',
        headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' },
        body: JSON.stringify(editCmd),
      });

    expect((await adminPost(reqAdmin())).status).toBe(403);
    isAdmin = true;
    const adminRes = await adminPost(reqAdmin());
    expect(adminRes.status).toBe(200);
    expect(calledRpcs).toHaveLength(1);
    expect(calledRpcs[0].fn).toBe('admin_edit_product_revision');
    expect((await adminRes.json()).product.status).toBe('pending_review');

    // Admin approve MUST reject products still in draft (e.g., mid-asset-transfer window)
    serviceProductStatus = 'draft';
    const approveDraftRes = await adminPost(
      new Request('http://localhost:3000/api/admin/moderation', {
        method: 'POST',
        headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' },
        body: JSON.stringify({
          command: 'approve',
          productId: '44444444-4444-4444-8444-444444444444',
        }),
      }),
    );
    expect(approveDraftRes.status).toBe(409);
    expect((await approveDraftRes.json()).error).toBe('PRODUCT_NOT_PENDING_REVIEW');
  });

  it('rolls back partial submission and cleans up copied storage objects if logo or screenshot transfer fails', async () => {
    const removedPaths: string[] = [];
    const deletedProductIds: string[] = [];
    let failOnInsert = false;

    vi.doMock('@/lib/auth/account', () => ({
      verifiedSession: vi.fn(async () => ({ userId: 'u1', getToken: async () => 'tok' })),
      readAccount: vi.fn(async () => ({ state: 'ready', profile: { id: 'prof-1' }, isAdmin: false })),
    }));
    vi.doMock('@/lib/supabase/server', () => ({
      createUserDatabase: vi.fn(() => ({
        from: (table: string) => {
          if (table === 'account_drafts') {
            return {
              select: () => ({
                eq: () => ({
                  maybeSingle: async () => ({
                    data: { id: '33333333-3333-4333-8333-333333333333', maker_id: 'prof-1', data: BASE_VALID },
                    error: null,
                  }),
                }),
              }),
            };
          }
          if (table === 'draft_assets') {
            return {
              select: () => ({
                eq: () => ({
                  order: async () => ({
                    data: [
                      {
                        id: 'a1',
                        kind: 'logo',
                        object_path: 'draft/logo.png',
                        mime_type: 'image/png',
                        byte_size: 4,
                        alt_text: 'Logo',
                      },
                      {
                        id: 'a2',
                        kind: 'screenshot',
                        object_path: 'draft/shot-missing.png',
                        mime_type: 'image/png',
                        byte_size: 4,
                        alt_text: 'Shot',
                      },
                    ],
                    error: null,
                  }),
                }),
              }),
            };
          }
          throw new Error(`Unexpected user table ${table}`);
        },
      })),
      createServiceDatabase: vi.fn(() => {
        const selectChain = {
          eq: () => selectChain,
          neq: () => selectChain,
          in: () => selectChain,
          ilike: () => selectChain,
          limit: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
        };
        return {
          rpc: () => ({
            single: async () => ({
              data: {
                id: 'prod-rollback-1',
                slug: 'focuspad-app',
                name: 'FocusPad',
                status: 'pending_review',
                canonical_url: 'example.com',
              },
              error: null,
            }),
          }),
          storage: {
            from: (bucket: string) => ({
              download: async (path: string) => {
                if (bucket === 'draft-assets' && path === 'draft/logo.png') {
                  return { data: new Blob([new Uint8Array([1, 2, 3, 4])]), error: null };
                }
                return { data: null, error: { message: 'Object not found' } };
              },
              upload: async () => ({ error: null }),
              remove: async (paths: string[]) => {
                removedPaths.push(...paths);
                return { error: null };
              },
            }),
          },
          from: (table: string) => {
            if (table === 'products') {
              return {
                select: () => selectChain,
                delete: () => ({
                  eq: (_col: string, val: string) => ({
                    eq: () => ({
                      select: () => ({
                        maybeSingle: async () => {
                          deletedProductIds.push(val);
                          return { data: { id: val }, error: null };
                        },
                      }),
                    }),
                  }),
                }),
              };
            }
            if (table === 'product_assets') {
              return {
                insert: async () =>
                  failOnInsert ? { error: { message: 'insert failed' } } : { error: null },
              };
            }
            throw new Error(`Unexpected service table ${table}`);
          },
        };
      }),
    }));

    const { POST } = await import('@/app/api/account/submissions/route');
    const makeReq = () =>
      new Request('http://localhost:3000/api/account/submissions', {
        method: 'POST',
        headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' },
        body: JSON.stringify({ draftId: '33333333-3333-4333-8333-333333333333' }),
      });

    // Scenario A: first asset uploaded to product-assets, second asset download fails -> full cleanup & 503
    const downloadFailRes = await POST(makeReq());
    expect(downloadFailRes.status).toBe(503);
    expect((await downloadFailRes.json()).error).toBe('ASSET_TRANSFER_FAILED');
    expect(removedPaths).toHaveLength(1);
    expect(removedPaths[0]).toMatch(/^prod-rollback-1\/.+\.png$/);
    expect(deletedProductIds).toEqual(['prod-rollback-1']);

    // Scenario B: product-assets upload succeeds on first asset, product_assets.insert fails -> orphaned upload removed & row deleted
    removedPaths.length = 0;
    deletedProductIds.length = 0;
    failOnInsert = true;
    const insertFailRes = await POST(makeReq());
    expect(insertFailRes.status).toBe(503);
    expect((await insertFailRes.json()).error).toBe('ASSET_TRANSFER_FAILED');
    expect(removedPaths).toHaveLength(1);
    expect(deletedProductIds).toEqual(['prod-rollback-1']);
  });
});
