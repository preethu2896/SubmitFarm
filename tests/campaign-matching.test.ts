import { expect, test } from 'vitest';
import { campaignDataFromImport, type CampaignProduct } from '@/lib/directories/campaign-products';
import { campaignMatches, intakeKey } from '@/lib/directories/campaign-matching';
import { reviewDirectoryBatch } from '@/lib/directories/campaign-batches';
import { getPublicDirectory } from '@/lib/directories/public-catalog';
import { loadCurlShipPublicIndex } from '@/lib/directories/curlship-listing-check';

const evidenceDate = new Date('2026-12-15T12:00:00Z');
const product: CampaignProduct = {
  id: 'b1900000-0000-4000-8000-000000000001', source_product_id: null, package_id: 'growth', revision: 2,
  data: campaignDataFromImport('https://example.org', { title: 'Example', description: 'A developer tool.', categories: ['developer-tools'] }),
};
const match = (productAtReview = product, reserved = new Set<string>(), now = evidenceDate) =>
  campaignMatches(productAtReview, reserved, now, { status: 'no-match' });
const reviewBatch = (currentProduct: CampaignProduct, ids: string[], reserved = new Set<string>()) =>
  reviewDirectoryBatch(currentProduct, ids, reserved, evidenceDate, { status: 'no-match' });

test('counts only evidenced ready routes and explains blockers without padding coverage', () => {
  const matches = match();
  expect(matches).toMatchObject({ limit: 60, readyCount: 1, catalogueCount: 134 });
  expect(matches.destinations.find(row => row.id === 'curlship')).toMatchObject({
    state: 'ready', guideVersion: '1.0.0', fee: 'Free listing',
  });
  expect(matches.destinations.find(row => row.id === 'peerpush-com')).toMatchObject({ state: 'owner-assisted' });
  expect(matches.destinations.find(row => row.id === 'awesome-tools')).toMatchObject({ state: 'needs-verification' });
  expect(matches.destinations.find(row => row.id === 'sourceforge')).toMatchObject({ state: 'researched' });
  expect(match({ ...product, data: { ...product.data, category: '' } }).readyCount).toBe(0);
  expect(match({ ...product, data: { ...product.data, website: 'https://preview.internal' } }).readyCount).toBe(0);
  expect(match(product, new Set(), new Date('2027-02-01')).readyCount).toBe(0);
  expect(match().destinations.map(row => row.id)).toEqual(match().destinations.map(row => row.id));
});

test('blocks Zipora’s verified listing and folds shared and syndicated intake identities', () => {
  const known = match({ ...product, data: { ...product.data, website: 'https://www.zipora.online/?ref=sample' } });
  expect(known.readyCount).toBe(0);
  expect(known.destinations.find(row => row.id === 'curlship')).toMatchObject({
    state: 'duplicate', listing: 'https://curlship.com/l/15794',
  });
  expect(intakeKey(getPublicDirectory('g2')!)).toBe(intakeKey(getPublicDirectory('capterra')!));
  expect(intakeKey(getPublicDirectory('sourceforge')!)).toBe(intakeKey(getPublicDirectory('slashdot-org')!));
  const reserved = new Set([intakeKey(getPublicDirectory('curlship')!)]);
  expect(match(product, reserved).readyCount).toBe(0);
  expect(reviewBatch(product, ['curlship'], reserved)).toBeNull();
  expect(campaignMatches(product, new Set(), evidenceDate, { status: 'listed', id: 123 }).readyCount).toBe(0);
  expect(campaignMatches(product, new Set(), evidenceDate, { status: 'unknown' }).readyCount).toBe(0);
});

test('approves only named, unique, eligible selections and binds the digest to saved facts and revision', () => {
  const review = reviewBatch(product, ['curlship'])!;
  expect(review.snapshot).toMatchObject({ revision: 2, packageId: 'growth', mode: 'simulation-only' });
  expect(review.snapshot.destinations[0]).toMatchObject({ id: 'curlship', guide: { version: '1.0.0' } });
  expect(review.digest).toBe(reviewBatch(product, ['curlship'])?.digest);
  expect(review.digest).not.toBe(reviewBatch({ ...product, revision: 3 }, ['curlship'])?.digest);
  expect(review.digest).not.toBe(reviewBatch({
    ...product, data: { ...product.data, description: 'Edited' },
  }, ['curlship'])?.digest);
  for (const ids of [[], ['curlship', 'curlship'], ['peerpush-com'], ['not-a-directory']]) {
    expect(reviewBatch(product, ids)).toBeNull();
  }
});

test('reads the documented public listing index without sending a private website or following redirects', async () => {
  const hosts = await loadCurlShipPublicIndex(async (url, options) => {
    expect(url).toBe('https://curlship.com/api/listings');
    expect(options).toMatchObject({ method: 'GET', redirect: 'error' });
    expect(options?.body).toBeUndefined();
    return Response.json({ ok: true, listings: [{ id: 15794, url: 'https://www.zipora.online/?ref=curlship' }] });
  });
  expect(hosts?.get('zipora.online')).toBe(15794);
  await expect(loadCurlShipPublicIndex(async () => Response.json({ ok: true, listings: [{ id: 'invalid' }] }))).resolves.toBeNull();
  await expect(loadCurlShipPublicIndex(async () => new Response(null, { status: 503 }))).resolves.toBeNull();
});
