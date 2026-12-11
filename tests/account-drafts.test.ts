import { beforeEach, describe, expect, it, vi } from 'vitest';
import { accountDraftData } from '@/lib/account-drafts';

const mockState = vi.hoisted(() => ({
  session: null as null | { userId: string; getToken: () => Promise<string | null> },
  accountState: 'ready' as 'ready' | 'needs-profile' | 'blocked' | 'unavailable',
  getResult: { data: [] as unknown[], error: null as null | { code?: string } },
  existingImportResult: { data: null as unknown, error: null as null | { code?: string } },
  mutateResult: { data: null as unknown, error: null as null | { code?: string } },
  deleteResult: { data: [] as unknown[], error: null as null | { code?: string } },
  websiteResult: null as null | {
    maker_id: string; status: string; slug: string; published_at?: string; launch_week_start?: string;
  },
  websiteFilters: [] as Array<[string, unknown]>,
  calls: {
    eqs: [] as Array<[string, unknown]>,
    insertPayload: null as unknown,
    updatePayload: null as unknown,
    deleteCalled: false,
  },
}));

vi.mock('server-only', () => ({}));

vi.mock('@/lib/auth/account', () => ({
  verifiedSession: vi.fn(async () => mockState.session),
  readAccount: vi.fn(async () =>
    mockState.accountState === 'ready'
      ? { state: 'ready', profile: { id: 'prof-1' }, isAdmin: false }
      : { state: mockState.accountState },
  ),
}));

vi.mock('@/lib/supabase/server', () => ({
  createUserDatabase: vi.fn(() => ({
    from: (table: string) => {
      if (table === 'products') {
        const chain = {
          eq: (column: string, value: unknown) => {
            mockState.websiteFilters.push([column, value]);
            return chain;
          },
          lte: (column: string, value: unknown) => chain.eq(column, value),
          or: (filter: string) => chain.eq('or', filter),
          limit: () => ({ maybeSingle: async () => ({ data: mockState.websiteResult, error: null }) }),
        };
        return { select: () => chain };
      }
      if (table !== 'account_drafts') throw new Error(`Unexpected table: ${table}`);
      return {
        select: () => ({
          order: () => ({
            limit: async () => mockState.getResult,
          }),
          eq: (col: string, val: unknown) => {
            mockState.calls.eqs.push([col, val]);
            return {
              maybeSingle: async () => mockState.existingImportResult,
            };
          },
        }),
        insert: (payload: unknown) => {
          mockState.calls.insertPayload = payload;
          return {
            select: () => ({
              maybeSingle: async () => mockState.mutateResult,
            }),
          };
        },
        update: (payload: unknown) => {
          mockState.calls.updatePayload = payload;
          const chain = {
            eq: (col: string, val: unknown) => {
              mockState.calls.eqs.push([col, val]);
              return chain;
            },
            select: () => ({
              maybeSingle: async () => mockState.mutateResult,
            }),
          };
          return chain;
        },
        delete: () => {
          mockState.calls.deleteCalled = true;
          const chain = {
            eq: (col: string, val: unknown) => {
              mockState.calls.eqs.push([col, val]);
              return chain;
            },
            select: async () => mockState.deleteResult,
          };
          return chain;
        },
      };
    },
  })),
}));

import { DELETE, GET, POST } from '@/app/api/account/drafts/route';
import { POST as checkWebsite } from '@/app/api/products/website-check/route';

const valid = {
  website: 'https://example.com',
  name: 'Example',
  tagline: 'A useful product',
  description: 'A product with a clear explanation of its purpose.',
  category: 'productivity',
  pricing: 'Free',
};

const draftId = '11111111-1111-4111-8111-111111111111';
const importKey = '22222222-2222-4222-8222-222222222222';

function makeRequest(method: string, body?: unknown, options?: { origin?: string; contentType?: string }): Request {
  const headers = new Headers();
  if (options?.origin !== 'omit') headers.set('origin', options?.origin ?? 'http://localhost:3000');
  if (options?.contentType !== 'omit') headers.set('content-type', options?.contentType ?? 'application/json');
  return new Request('http://localhost:3000/api/account/drafts', {
    method,
    headers,
    body: typeof body === 'string' ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });
}

describe('account draft boundary', () => {
  it('accepts product facts only', () => {
    expect(accountDraftData.safeParse(valid).success).toBe(true);
  });
  it('rejects supplied ownership and publication state', () => {
    for (const extra of [{ maker_id: 'other' }, { status: 'published' }, { completed_test_count: 99 }]) {
      expect(accountDraftData.safeParse({ ...valid, ...extra }).success).toBe(false);
    }
  });
  it('rejects credentials, unknown categories and unbounded input', () => {
    for (const extra of [
      { website: 'https://user:password@example.com' },
      { category: 'invented' },
      { description: 'a'.repeat(2001) },
    ]) {
      expect(accountDraftData.safeParse({ ...valid, ...extra }).success).toBe(false);
    }
  });
});

describe('/api/account/drafts route handlers', () => {
  beforeEach(() => {
    mockState.session = { userId: 'user_a', getToken: async () => 'tok' };
    mockState.accountState = 'ready';
    mockState.getResult = { data: [], error: null };
    mockState.existingImportResult = { data: null, error: null };
    mockState.mutateResult = { data: { id: draftId, data: valid, revision: 1, updated_at: '2026-12-06T00:00:00Z' }, error: null };
    mockState.deleteResult = { data: [{ id: draftId }], error: null };
    mockState.websiteResult = null;
    mockState.websiteFilters = [];
    mockState.calls = { eqs: [], insertPayload: null, updatePayload: null, deleteCalled: false };
  });

  it('blocks a second ZIPora draft and directs the maker to the existing submission', async () => {
    mockState.websiteResult = { maker_id: 'prof-1', status: 'approved', slug: 'zipora', launch_week_start: '2026-12-14' };
    const website = 'http://www.zipora.online./?source=test';
    const checked = await checkWebsite(makeRequest('POST', { website }));
    expect(checked.status).toBe(409);
    expect(await checked.json()).toMatchObject({
      error: 'DUPLICATE_URL', href: '/dashboard', message: 'zipora.online is already scheduled.',
    });
    expect(mockState.websiteFilters).toContainEqual(['canonical_url', 'zipora.online']);
    expect(mockState.websiteFilters.find(([column]) => column === 'or')?.[1]).toContain('maker_id.eq.prof-1');

    const saved = await POST(makeRequest('POST', { data: { ...valid, website } }));
    expect(saved.status).toBe(409);
    expect(mockState.calls.insertPayload).toBeNull();
  });

  it('links an already published website to its public page and the dashboard', async () => {
    mockState.websiteResult = {
      maker_id: 'prof-1', status: 'published', slug: 'zipora', published_at: '2026-12-01T00:00:00Z',
    };
    for (const session of [mockState.session, null]) {
      mockState.session = session;
      const response = await checkWebsite(makeRequest('POST', { website: 'https://www.zipora.online/' }));
      expect(response.status).toBe(409);
      expect(await response.json()).toMatchObject({
        message: 'zipora.online is already listed.',
        href: '/products/zipora',
        dashboardHref: '/dashboard',
      });
    }
  });

  it('queries only published products for a guest website check', async () => {
    mockState.session = null;
    const response = await checkWebsite(makeRequest('POST', { website: 'https://zipora.online' }));
    expect(response.status).toBe(200);
    expect(mockState.websiteFilters).toContainEqual(['status', 'published']);
    expect(mockState.websiteFilters.some(([column]) => column === 'or')).toBe(false);
  });

  it('rejects unauthenticated GET and incomplete accounts with 401', async () => {
    mockState.session = null;
    expect((await GET()).status).toBe(401);

    mockState.session = { userId: 'user_a', getToken: async () => 'tok' };
    mockState.accountState = 'needs-profile';
    expect((await GET()).status).toBe(401);
  });

  it('rejects cross-origin, non-JSON, oversized, and unauthenticated POST mutations', async () => {
    expect((await POST(makeRequest('POST', { data: valid }, { origin: 'https://evil.invalid' }))).status).toBe(403);
    expect((await POST(makeRequest('POST', { data: valid }, { contentType: 'text/plain' }))).status).toBe(415);
    expect((await POST(makeRequest('POST', 'x'.repeat(36001)))).status).toBe(413);

    // Payload fitting under 36,000 request bytes still enforces individual field bounds and 31,000 data byte cap
    const overFieldRes = await POST(
      makeRequest('POST', { data: { ...valid, launchComment: 'x'.repeat(1501) } }),
    );
    expect(overFieldRes.status).toBe(400);

    mockState.session = null;
    expect((await POST(makeRequest('POST', { data: valid }))).status).toBe(401);
  });

  it('requires revision for edit and rejects mixed id + importKey', async () => {
    const missingRev = await POST(makeRequest('POST', { id: draftId, data: valid }));
    expect(missingRev.status).toBe(400);
    expect(await missingRev.json()).toEqual({ error: 'REVISION_REQUIRED' });

    const mixed = await POST(makeRequest('POST', { id: draftId, revision: 1, importKey, data: valid }));
    expect(mixed.status).toBe(400);
    expect(await mixed.json()).toEqual({ error: 'INVALID_DRAFT' });
  });

  it('edits an existing draft with matching id + revision and returns 409 on stale/cross-owner conflict', async () => {
    mockState.mutateResult = { data: { id: draftId, data: valid, revision: 2, updated_at: '2026-12-06T00:01:00Z' }, error: null };
    const ok = await POST(makeRequest('POST', { id: draftId, revision: 1, data: valid }));
    expect(ok.status).toBe(200);
    expect(mockState.calls.eqs).toEqual([['id', draftId], ['revision', 1]]);
    expect((await ok.json()).draft.revision).toBe(2);

    mockState.mutateResult = { data: null, error: null };
    const stale = await POST(makeRequest('POST', { id: draftId, revision: 1, data: valid }));
    expect(stale.status).toBe(409);
    expect(await stale.json()).toEqual({ error: 'DRAFT_CHANGED_OR_UNAVAILABLE' });
  });

  it('handles browser import idempotently and maps 23505 race to 409 IMPORT_RETRY', async () => {
    const first = await POST(makeRequest('POST', { importKey, data: valid }));
    expect(first.status).toBe(200);
    expect(mockState.calls.insertPayload).toEqual({ data: valid, import_key: importKey });

    mockState.existingImportResult = {
      data: { id: draftId, data: valid, revision: 1, updated_at: '2026-12-06T00:00:00Z' },
      error: null,
    };
    const retry = await POST(makeRequest('POST', { importKey, data: valid }));
    expect(retry.status).toBe(200);
    expect(await retry.json()).toMatchObject({ alreadyImported: true });

    mockState.existingImportResult = { data: null, error: null };
    mockState.mutateResult = { data: null, error: { code: '23505' } };
    const race = await POST(makeRequest('POST', { importKey, data: valid }));
    expect(race.status).toBe(409);
    expect(await race.json()).toEqual({ error: 'IMPORT_RETRY' });
  });

  it('deletes with matching id + revision and rejects stale, cross-owner, non-JSON, or cross-origin DELETE', async () => {
    expect((await DELETE(makeRequest('DELETE', { id: draftId, revision: 1 }, { origin: 'https://evil.invalid' }))).status).toBe(403);
    expect((await DELETE(makeRequest('DELETE', { id: draftId, revision: 1 }, { contentType: 'text/plain' }))).status).toBe(415);

    const ok = await DELETE(makeRequest('DELETE', { id: draftId, revision: 2 }));
    expect(ok.status).toBe(200);
    expect(mockState.calls.deleteCalled).toBe(true);
    expect(mockState.calls.eqs).toEqual([['id', draftId], ['revision', 2]]);

    mockState.deleteResult = { data: [], error: null };
    const conflict = await DELETE(makeRequest('DELETE', { id: draftId, revision: 1 }));
    expect(conflict.status).toBe(409);
    expect(await conflict.json()).toEqual({ error: 'DRAFT_CHANGED_OR_UNAVAILABLE' });
  });
});
