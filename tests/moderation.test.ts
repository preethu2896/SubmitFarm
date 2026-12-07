import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  allocateUniqueSlug,
  canonicalProductUrl,
  slugifyProductName,
} from '@/lib/products/canonical-url';

const PROFILE_ID = '11111111-1111-4111-8111-111111111111';
const OTHER_PROFILE_ID = '22222222-2222-4222-8222-222222222222';
const DRAFT_ID = '33333333-3333-4333-8333-333333333333';
const PRODUCT_ID = '44444444-4444-4444-8444-444444444444';
const ASSET_ID = '55555555-5555-4555-8555-555555555555';
const REPORT_ID = '66666666-6666-4666-8666-666666666666';

describe('canonical URL normalization and slug allocation', () => {
  it('normalizes scheme, www prefix, default ports, queries, and trailing slashes while preserving distinct subdomains', () => {
    expect(canonicalProductUrl('https://WWW.Zipora.online:443/?utm_source=test#top')).toBe('zipora.online');
    expect(canonicalProductUrl('http://zipora.online/')).toBe('zipora.online');
    expect(canonicalProductUrl('https://zipora.online/tools/pdf/')).toBe('zipora.online/tools/pdf');
    expect(canonicalProductUrl('https://app.zipora.online')).toBe('app.zipora.online');
    expect(() => canonicalProductUrl('ftp://zipora.online')).toThrow('INVALID_PRODUCT_URL');
  });

  it('generates schema-safe slugs and allocates unique suffixes', () => {
    expect(slugifyProductName('Zipora Online — PDF Suite!', 'https://zipora.online')).toBe('zipora-online-pdf-suite');
    expect(slugifyProductName('!!!', 'https://www.zipora.online')).toBe('zipora-online');
    expect(allocateUniqueSlug('zipora', new Set(['zipora', 'zipora-2']))).toBe('zipora-3');
  });
});

describe('B06 submission, moderation, and report route boundaries', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('enforces admin boundary (401/403), moderation actions, and audit records', async () => {
    let signedIn = false;
    let isAdmin = false;
    const insertedEvents: Array<Record<string, unknown>> = [];
    const insertedNotes: Array<Record<string, unknown>> = [];
    let currentProductStatus = 'pending_review';
    let currentMakerId = PROFILE_ID;
    let lastTransferPayload: Record<string, unknown> | null = null;

    vi.doMock('@/lib/auth/account', () => ({
      verifiedSession: vi.fn(async () =>
        signedIn ? { userId: 'user_test', getToken: async () => 'jwt' } : null,
      ),
      readAccount: vi.fn(async () => ({
        state: 'ready',
        isAdmin,
        profile: {
          id: isAdmin ? OTHER_PROFILE_ID : PROFILE_ID,
          handle: 'tester',
          display_name: 'Tester',
          bio: '',
          avatar_url: null,
          country_code: null,
          created_at: '',
          updated_at: '',
        },
      })),
    }));

    vi.doMock('@/lib/supabase/server', () => ({
      createUserDatabase: vi.fn(),
      createServiceDatabase: vi.fn(() => ({
        storage: {
          from: () => ({
            createSignedUrls: async () => ({ data: [], error: null }),
          }),
        },
        from: (table: string) => {
          if (table === 'products') {
            return {
              select: () => ({
                eq: (col: string, val: string) => {
                  if (col === 'is_sample') {
                    return {
                      order: () => ({
                        limit: async () => ({ data: [], error: null }),
                      }),
                      eq: () => ({
                        order: () => ({
                          limit: async () => ({ data: [], error: null }),
                        }),
                      }),
                    };
                  }
                  if (col === 'id') {
                    return {
                      maybeSingle: async () =>
                        val === PRODUCT_ID
                          ? {
                              data: {
                                id: PRODUCT_ID,
                                maker_id: currentMakerId,
                                status: currentProductStatus,
                                canonical_url: 'zipora.online',
                                website_url: 'https://zipora.online',
                              },
                              error: null,
                            }
                          : { data: null, error: null },
                    };
                  }
                  return { data: [], error: null };
                },
              }),
              update: (payload: Record<string, unknown>) => ({
                eq: () => ({
                  select: () => ({
                    single: async () => {
                      if (typeof payload.status === 'string') currentProductStatus = payload.status;
                      if (typeof payload.maker_id === 'string') {
                        currentMakerId = payload.maker_id;
                        lastTransferPayload = payload;
                      }
                      return {
                        data: {
                          id: PRODUCT_ID,
                          status: currentProductStatus,
                          maker_id: currentMakerId,
                          canonical_url: 'zipora.online',
                        },
                        error: null,
                      };
                    },
                  }),
                }),
              }),
            };
          }
          if (table === 'product_assets') {
            return {
              update: () => ({
                eq: () => ({
                  eq: () => ({
                    select: () => ({
                      maybeSingle: async () => ({
                        data: { id: ASSET_ID, product_id: PRODUCT_ID, status: 'approved' },
                        error: null,
                      }),
                    }),
                    then: undefined,
                  }),
                }),
              }),
            };
          }
          if (table === 'moderation_events') {
            return {
              insert: (row: Record<string, unknown>) => {
                insertedEvents.push(row);
                return {
                  select: () => ({
                    single: async () => ({ data: { id: '77777777-7777-4777-8777-777777777777' }, error: null }),
                  }),
                };
              },
            };
          }
          if (table === 'moderation_internal_notes') {
            return {
              insert: async (row: Record<string, unknown>) => {
                insertedNotes.push(row);
                return { data: row, error: null };
              },
            };
          }
          if (table === 'product_reports') {
            return {
              select: () => ({
                order: () => ({
                  limit: async () => ({ data: [], error: null }),
                }),
                eq: () => ({
                  maybeSingle: async () => ({
                    data: { id: REPORT_ID, product_id: PRODUCT_ID, status: 'open' },
                    error: null,
                  }),
                }),
              }),
              update: (payload: Record<string, unknown>) => ({
                eq: () => ({
                  select: () => ({
                    single: async () => ({
                      data: { id: REPORT_ID, product_id: PRODUCT_ID, ...payload },
                      error: null,
                    }),
                  }),
                }),
              }),
            };
          }
          if (table === 'profiles') {
            return {
              select: () => ({
                eq: () => ({
                  maybeSingle: async () => ({
                    data: { id: OTHER_PROFILE_ID, handle: 'new-maker', display_name: 'New Maker' },
                    error: null,
                  }),
                }),
              }),
            };
          }
          return {};
        },
      })),
    }));

    const { GET, POST } = await import('@/app/api/admin/moderation/route');

    const postCmd = (body: unknown, origin = 'http://localhost:3000'): Request =>
      new Request('http://localhost:3000/api/admin/moderation', {
        method: 'POST',
        headers: { origin, 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });

    // Unauthenticated denied (401)
    expect((await GET(new Request('http://localhost:3000/api/admin/moderation'))).status).toBe(401);

    // Signed-in non-admin denied (403)
    signedIn = true;
    isAdmin = false;
    expect((await GET(new Request('http://localhost:3000/api/admin/moderation'))).status).toBe(403);
    expect((await POST(postCmd({ command: 'approve', productId: PRODUCT_ID }))).status).toBe(403);

    // Server-verified admin allowed
    isAdmin = true;
    expect((await GET(new Request('http://localhost:3000/api/admin/moderation'))).status).toBe(200);
    expect((await POST(postCmd({ command: 'approve', productId: PRODUCT_ID }, 'https://evil.invalid'))).status).toBe(403);

    // Reject requires at least 5-char makerNote
    expect(
      (await POST(postCmd({ command: 'reject', productId: PRODUCT_ID, makerNote: 'no' }))).status,
    ).toBe(400);

    // Approve + internal note creates event and private internal note
    const approved = await POST(
      postCmd({
        command: 'approve',
        productId: PRODUCT_ID,
        makerNote: 'Looks great.',
        internalNote: 'Verified domain and copy.',
      }),
    );
    expect(approved.status).toBe(200);
    expect(currentProductStatus).toBe('approved');
    expect(insertedEvents[0]).toMatchObject({ action: 'approved', maker_note: 'Looks great.' });
    expect(insertedNotes[0]).toMatchObject({ note: 'Verified domain and copy.' });

    // Resolve report + transfer ownership
    const resolved = await POST(
      postCmd({
        command: 'resolve_report',
        reportId: REPORT_ID,
        status: 'resolved',
        resolutionNote: 'Verified ownership',
      }),
    );
    expect(resolved.status).toBe(200);

    const transferred = await POST(
      postCmd({
        command: 'transfer_ownership',
        productId: PRODUCT_ID,
        targetProfileId: OTHER_PROFILE_ID,
      }),
    );
    expect(transferred.status).toBe(200);
    expect(currentMakerId).toBe(OTHER_PROFILE_ID);
    expect(lastTransferPayload).toMatchObject({ maker_id: OTHER_PROFILE_ID, source_draft_id: null });
  });

  it('prevents duplicate product rows for rejected drafts and supports rejected resubmission', async () => {
    const events: Array<Record<string, unknown>> = [];
    vi.doMock('@/lib/auth/account', () => ({
      verifiedSession: vi.fn(async () => ({ userId: 'user_a', getToken: async () => 'jwt' })),
      readAccount: vi.fn(async () => ({
        state: 'ready',
        isAdmin: false,
        profile: {
          id: PROFILE_ID,
          handle: 'maker-a',
          display_name: 'Maker A',
          bio: '',
          avatar_url: null,
          country_code: null,
          created_at: '',
          updated_at: '',
        },
      })),
    }));

    vi.doMock('@/lib/supabase/server', () => ({
      createUserDatabase: vi.fn(() => ({
        from: (table: string) => {
          if (table === 'account_drafts') {
            return {
              select: () => ({
                eq: () => ({
                  maybeSingle: async () => ({
                    data: {
                      id: DRAFT_ID,
                      maker_id: PROFILE_ID,
                      data: {
                        website: 'https://zipora.online',
                        name: 'Zipora',
                        tagline: 'Clean tagline for product',
                        description: 'Detailed product description with at least twenty characters.',
                        category: 'productivity',
                        pricing: 'Free',
                      },
                    },
                    error: null,
                  }),
                }),
              }),
            };
          }
          if (table === 'products') {
            return {
              select: () => ({
                eq: () => ({
                  eq: () => ({
                    maybeSingle: async () => ({
                      data: { id: PRODUCT_ID, maker_id: PROFILE_ID, status: 'rejected' },
                      error: null,
                    }),
                  }),
                }),
              }),
            };
          }
          return {};
        },
      })),
      createServiceDatabase: vi.fn(() => ({
        from: (table: string) => {
          if (table === 'products') {
            return {
              select: (cols: string) => {
                if (cols === 'id,status') {
                  return {
                    eq: () => ({
                      in: () => ({
                        limit: () => ({ maybeSingle: async () => ({ data: { id: PRODUCT_ID, status: 'rejected' }, error: null }) }),
                      }),
                    }),
                  };
                }
                return {
                  eq: () => ({
                    eq: () => ({
                      in: () => ({
                        neq: () => ({
                          limit: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
                        }),
                      }),
                    }),
                  }),
                };
              },
              update: () => ({
                eq: () => ({
                  eq: () => ({
                    in: () => ({
                      select: () => ({
                        maybeSingle: async () => ({
                          data: {
                            id: PRODUCT_ID,
                            slug: 'zipora',
                            name: 'Zipora',
                            status: 'pending_review',
                            canonical_url: 'zipora.online',
                          },
                          error: null,
                        }),
                      }),
                    }),
                  }),
                }),
              }),
            };
          }
          if (table === 'product_categories') {
            return {
              delete: () => ({ eq: async () => ({ error: null }) }),
              insert: async () => ({ error: null }),
            };
          }
          if (table === 'moderation_events') {
            return {
              insert: async (row: Record<string, unknown>) => {
                events.push(row);
                return { error: null };
              },
            };
          }
          return {};
        },
      })),
    }));

    const { POST } = await import('@/app/api/account/submissions/route');
    const dupDraftSubmit = await POST(
      new Request('http://localhost:3000/api/account/submissions', {
        method: 'POST',
        headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' },
        body: JSON.stringify({ draftId: DRAFT_ID }),
      }),
    );
    expect(dupDraftSubmit.status).toBe(409);
    expect((await dupDraftSubmit.json()).error).toBe('DRAFT_HAS_EXISTING_SUBMISSION');

    const resubmit = await POST(
      new Request('http://localhost:3000/api/account/submissions', {
        method: 'POST',
        headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' },
        body: JSON.stringify({
          productId: PRODUCT_ID,
          data: {
            website: 'https://zipora.online',
            name: 'Zipora Updated',
            tagline: 'Updated product tagline',
            description: 'Updated description explaining what changed after review feedback.',
            category: 'productivity',
            pricing: 'Freemium',
          },
        }),
      }),
    );
    expect(resubmit.status).toBe(200);
    expect((await resubmit.json()).product.status).toBe('pending_review');
    expect(events[0]).toMatchObject({
      product_id: PRODUCT_ID,
      action: 'submitted',
      from_status: 'rejected',
      to_status: 'pending_review',
    });
  });

  it('blocks duplicate canonical URL submissions without leaking private maker fields and supports reports', async () => {
    vi.doMock('@/lib/auth/account', () => ({
      verifiedSession: vi.fn(async () => ({ userId: 'user_b', getToken: async () => 'jwt' })),
      readAccount: vi.fn(async () => ({
        state: 'ready',
        isAdmin: false,
        profile: {
          id: OTHER_PROFILE_ID,
          handle: 'maker-b',
          display_name: 'Maker B',
          bio: '',
          avatar_url: null,
          country_code: null,
          created_at: '',
          updated_at: '',
        },
      })),
    }));

    vi.doMock('@/lib/supabase/server', () => ({
      createUserDatabase: vi.fn(() => ({
        from: (table: string) => {
          if (table === 'account_drafts') {
            return {
              select: () => ({
                eq: () => ({
                  maybeSingle: async () => ({
                    data: {
                      id: DRAFT_ID,
                      maker_id: OTHER_PROFILE_ID,
                      data: {
                        website: 'https://WWW.Zipora.online/?ref=test',
                        name: 'Zipora Clone',
                        tagline: 'Duplicate submission test tool',
                        description: 'Testing duplicate canonical URL handling cleanly without leaks.',
                        category: 'productivity',
                        pricing: 'Free',
                      },
                    },
                    error: null,
                  }),
                }),
              }),
            };
          }
          if (table === 'product_reports') {
            return {
              insert: () => ({
                select: () => ({
                  single: async () => ({
                    data: {
                      id: REPORT_ID,
                      product_id: PRODUCT_ID,
                      reason: 'ownership_claim',
                      status: 'open',
                      created_at: '2026-12-06T00:00:00Z',
                    },
                    error: null,
                  }),
                }),
              }),
            };
          }
          return {};
        },
      })),
      createServiceDatabase: vi.fn(() => ({
        from: (table: string) => {
          if (table === 'products') {
            return {
              select: (cols: string) => {
                if (cols.includes('source_draft_id') || cols === 'id,status') {
                  return {
                    eq: () => ({
                      in: () => ({
                        limit: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
                      }),
                    }),
                  };
                }
                if (cols === 'id') {
                  return {
                    eq: () => ({ maybeSingle: async () => ({ data: { id: PRODUCT_ID }, error: null }) }),
                  };
                }
                return {
                  eq: () => ({
                    eq: () => ({
                      in: () => ({
                        limit: () => ({
                          maybeSingle: async () => ({
                            data: {
                              id: PRODUCT_ID,
                              name: 'Zipora',
                              canonical_url: 'zipora.online',
                            },
                            error: null,
                          }),
                        }),
                      }),
                    }),
                  }),
                };
              },
            };
          }
          return {};
        },
      })),
    }));

    const { POST: submitPost } = await import('@/app/api/account/submissions/route');
    const { POST: reportPost } = await import('@/app/api/reports/route');

    const dupRes = await submitPost(
      new Request('http://localhost:3000/api/account/submissions', {
        method: 'POST',
        headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' },
        body: JSON.stringify({ draftId: DRAFT_ID }),
      }),
    );

    expect(dupRes.status).toBe(409);
    const dupJson = await dupRes.json();
    expect(dupJson.error).toBe('DUPLICATE_URL');
    expect(dupJson.existingProduct).toEqual({
      id: PRODUCT_ID,
      name: 'Zipora',
      canonicalUrl: 'zipora.online',
    });
    expect(dupJson.existingProduct.maker_id).toBeUndefined();

    const repRes = await reportPost(
      new Request('http://localhost:3000/api/reports', {
        method: 'POST',
        headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' },
        body: JSON.stringify({
          productId: PRODUCT_ID,
          reason: 'ownership_claim',
          details: 'I own zipora.online and can verify DNS.',
        }),
      }),
    );
    expect(repRes.status).toBe(201);
  });
});
