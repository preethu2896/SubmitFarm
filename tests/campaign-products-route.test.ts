import { beforeEach, expect, test, vi } from 'vitest';
import { GET, POST } from '@/app/api/account/campaign-products/route';
import { readAccount, verifiedSession } from '@/lib/auth/account';
import { createUserDatabase } from '@/lib/supabase/server';
import { campaignDataFromImport } from '@/lib/directories/campaign-products';

vi.mock('@/lib/auth/account', () => ({ readAccount: vi.fn(), verifiedSession: vi.fn() }));
vi.mock('@/lib/supabase/server', () => ({ createUserDatabase: vi.fn() }));

const makerId = 'b1800000-0000-4000-8000-000000000001';
const sourceId = 'b1800000-0000-4000-8000-000000000002';
const productId = 'b1800000-0000-4000-8000-000000000003';
const data = campaignDataFromImport('https://example.org', { title: 'Example', description: 'Example product details.' });
const payload = { action: 'create', packageId: 'growth', id: productId, sourceId, data };
const origin = 'https://submitfarm.com';
const post = (body: object, requestOrigin = origin) => POST(new Request(`${origin}/api/account/campaign-products`, {
  method: 'POST',
  headers: { Origin: requestOrigin, 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
}));

function authorize() {
  vi.mocked(verifiedSession).mockResolvedValue({ userId: 'test-owner', getToken: async () => 'test-token' });
  vi.mocked(readAccount).mockResolvedValue({
    state: 'ready', isAdmin: false,
    profile: { id: makerId, handle: 'test-owner', display_name: 'Owner', bio: '', avatar_url: null,
      country_code: null, created_at: '', updated_at: '' },
  });
}

beforeEach(() => vi.resetAllMocks());

test('protects private reads and writes before accessing product storage', async () => {
  vi.mocked(verifiedSession).mockResolvedValue(null);
  const response = await GET();
  expect(response.status).toBe(401);
  expect(response.headers.get('cache-control')).toBe('private, no-store');
  expect((await post(payload)).status).toBe(401);
  expect((await post(payload, 'https://elsewhere.example')).status).toBe(403);
  expect(createUserDatabase).not.toHaveBeenCalled();
});

test('rejects a source outside the current account before writing a private record', async () => {
  authorize();
  const query = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }) };
  const from = vi.fn().mockReturnValue(query);
  vi.mocked(createUserDatabase).mockReturnValue({ from } as never);
  const response = await post(payload);
  expect(response.status).toBe(404);
  expect(query.eq.mock.calls).toEqual([['id', sourceId], ['maker_id', makerId], ['is_sample', false]]);
  expect(from.mock.calls).toEqual([['products']]);
});

test('saves a new website exclusively to private storage with its selected package', async () => {
  authorize();
  const product = { id: productId, source_product_id: null, package_id: 'growth', data, revision: 1 };
  const query = { insert: vi.fn().mockReturnThis(), select: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({ data: product, error: null }) };
  const from = vi.fn().mockReturnValue(query);
  vi.mocked(createUserDatabase).mockReturnValue({ from } as never);
  const response = await post({ ...payload, sourceId: null });
  expect(response.status).toBe(201);
  expect(await response.json()).toEqual({ product });
  expect(from.mock.calls).toEqual([['directory_campaign_products']]);
  expect(query.insert).toHaveBeenCalledWith({ id: productId, source_product_id: null, package_id: 'growth', data });
});
