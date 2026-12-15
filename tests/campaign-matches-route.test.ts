import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { GET, POST } from '@/app/api/account/campaign-matches/route';
import { readAccount, verifiedSession } from '@/lib/auth/account';
import { createServiceDatabase, createUserDatabase } from '@/lib/supabase/server';
import { campaignDataFromImport, type CampaignProduct } from '@/lib/directories/campaign-products';

vi.mock('@/lib/auth/account', () => ({ readAccount: vi.fn(), verifiedSession: vi.fn() }));
vi.mock('@/lib/supabase/server', () => ({ createUserDatabase: vi.fn(), createServiceDatabase: vi.fn() }));
vi.mock('@/lib/directories/curlship-listing-check', () => ({ checkCurlShipListing: async () => ({ status: 'no-match' }) }));

const origin = 'https://submitfarm.com';
const endpoint = `${origin}/api/account/campaign-matches`;
const makerId = 'b1900000-0000-4000-8000-000000000001';
const product: CampaignProduct = {
  id: 'b1900000-0000-4000-8000-000000000002', source_product_id: null, package_id: 'starter', revision: 2,
  data: campaignDataFromImport('https://example.org', { title: 'Example', description: 'A developer tool.', categories: ['developer-tools'] }),
};
const batchId = 'b1900000-0000-4000-8000-000000000003';
const select = { productId: product.id, revision: product.revision, ids: ['curlship'] };
const createPost = (body: object, sentOrigin = origin) => POST(new Request(endpoint, {
  method: 'POST', headers: { Origin: sentOrigin, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
}));
const read = () => GET(new Request(`${endpoint}?product=${product.id}`));

function setup({ missing = false, ownerProduct = product as CampaignProduct | null } = {}) {
  vi.mocked(verifiedSession).mockResolvedValue({ userId: 'owner', getToken: async () => 'test-token' });
  vi.mocked(readAccount).mockResolvedValue({
    state: 'ready', isAdmin: false,
    profile: { id: makerId, handle: 'b19-owner', display_name: 'Owner', bio: '', avatar_url: null,
      country_code: null, created_at: '', updated_at: '' },
  });
  const products = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue({ data: ownerProduct, error: null }) };
  const batches = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockResolvedValue(missing ? { error: { code: 'PGRST205' } } : { data: [], error: null }),
    maybeSingle: vi.fn().mockResolvedValue(missing ? { error: { code: 'PGRST205' } } : { data: null, error: null }) };
  const rpc = vi.fn().mockResolvedValue(missing ? { error: { code: 'PGRST202' } } : { data: [], error: null });
  const from = vi.fn((table: string) => table === 'directory_campaign_products' ? products : batches);
  vi.mocked(createUserDatabase).mockReturnValue({ from, rpc } as never);
  const service = vi.fn().mockResolvedValue({ data: batchId, error: null });
  vi.mocked(createServiceDatabase).mockReturnValue({ rpc: service } as never);
  return { products, batches, rpc, service };
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-15T12:00:00Z'));
});
afterEach(() => vi.useRealTimers());

test('anonymous access, forged origin and another owner cannot reach the matcher', async () => {
  vi.mocked(verifiedSession).mockResolvedValue(null);
  const anonymous = await read();
  expect(anonymous.status).toBe(401);
  expect(anonymous.headers.get('cache-control')).toBe('private, no-store');
  expect((await createPost({ action: 'review', ...select }, 'https://other.example')).status).toBe(403);
  expect(createUserDatabase).not.toHaveBeenCalled();

  const { products, rpc, service } = setup({ ownerProduct: null });
  expect((await read()).status).toBe(404);
  expect(products.eq.mock.calls).toEqual([['maker_id', makerId], ['id', product.id]]);
  expect((await createPost({ action: 'review', ...select })).status).toBe(404);
  expect(rpc).not.toHaveBeenCalled();
  expect(service).not.toHaveBeenCalled();
});

test('matching and review remain usable when migration 015 is absent', async () => {
  const { service } = setup({ missing: true });
  expect(await (await read()).json()).toMatchObject({ readyCount: 1, approvalAvailable: false, batches: [] });
  const response = await createPost({ action: 'review', ...select });
  expect(response.status).toBe(200);
  const result = await response.json();
  expect(result).toMatchObject({ approvalAvailable: false, review: { snapshot: { mode: 'simulation-only' } } });
  expect((await createPost({ action: 'approve', ...select, id: batchId, digest: result.review.digest })).status).toBe(503);
  expect(service).not.toHaveBeenCalled();
});

test('only a current server-built snapshot can be approved and a replay returns the original batch', async () => {
  const { batches, service } = setup();
  const response = await createPost({ action: 'review', ...select });
  const { review } = await response.json();
  const approval = { action: 'approve', ...select, id: batchId, digest: review.digest };
  expect((await createPost({ ...approval, revision: 1 })).status).toBe(409);
  expect((await createPost({ ...approval, digest: 'a'.repeat(64) })).status).toBe(409);
  expect(service).not.toHaveBeenCalled();
  expect((await createPost(approval)).status).toBe(201);
  expect(service).toHaveBeenCalledExactlyOnceWith('approve_directory_batch', {
    p_owner: makerId, p_id: batchId, p_product: product.id, p_revision: 2,
    p_host: 'example.org', p_digest: review.digest, p_snapshot: review.snapshot,
  });
  batches.maybeSingle.mockResolvedValue({ error: null, data: {
    id: batchId, digest: review.digest, campaign_product_id: product.id,
  } });
  expect(await (await createPost(approval)).json()).toEqual({ id: batchId });
  expect(service).toHaveBeenCalledTimes(1);
});
