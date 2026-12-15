import { boundedBody } from '@/lib/auth/request-body';
import { campaignProductIdentity } from './campaign-matching';
import type { CurlShipListingCheck } from './campaign-matching';

const publicIndex = 'https://curlship.com/api/listings';
const maxBytes = 16_000_000;
let cache: { expires: number; hosts: Map<string, number> | null } | undefined;
let inflight: Promise<Map<string, number> | null> | undefined;

export async function loadCurlShipPublicIndex(request = fetch): Promise<Map<string, number> | null> {
  try {
    // The documented unfiltered GET returns the active catalogue. No saved product facts leave SubmitFarm.
    const response = await request(publicIndex, {
      method: 'GET', headers: { Accept: 'application/json' }, redirect: 'error',
      signal: AbortSignal.timeout(6500), cache: 'no-store',
    });
    if (!response.ok) return null;
    const result: unknown = JSON.parse(await boundedBody(response, maxBytes));
    if (!result || typeof result !== 'object' || !('ok' in result) || result.ok !== true ||
      !('listings' in result) || !Array.isArray(result.listings) || !result.listings.length) return null;
    const hosts = new Map<string, number>();
    for (const listing of result.listings) {
      if (!listing || !Number.isSafeInteger(listing.id) || listing.id <= 0 || typeof listing.url !== 'string') return null;
      const { host } = campaignProductIdentity(listing.url);
      const prior = hosts.get(host);
      if (!prior || listing.id < prior) hosts.set(host, listing.id);
    }
    return hosts;
  } catch {
    return null;
  }
}

export async function checkCurlShipListing(website: string): Promise<CurlShipListingCheck> {
  const now = Date.now();
  if (!cache || cache.expires <= now) {
    inflight ??= loadCurlShipPublicIndex().then(hosts => {
      cache = { hosts, expires: Date.now() + (hosts ? 300_000 : 20_000) };
      return hosts;
    }).finally(() => { inflight = undefined; });
    await inflight;
  }
  if (!cache?.hosts) return { status: 'unknown' };
  const id = cache.hosts.get(campaignProductIdentity(website).host);
  return id ? { status: 'listed', id } : { status: 'no-match' };
}
