import { createHash } from 'node:crypto';
import { campaignMatches, campaignProductIdentity, MATCH_RULES_VERSION, type CurlShipListingCheck } from './campaign-matching';
import { publicDirectories } from './public-catalog';
import { getPublicGuide } from './public-guides';
import type { CampaignProduct } from './campaign-products';

function digest(value: unknown) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

const catalogueVersion = digest(publicDirectories);

export function reviewDirectoryBatch(
  product: CampaignProduct, ids: readonly string[], reserved: ReadonlySet<string>, now: Date, curlShip: CurlShipListingCheck,
) {
  const matches = campaignMatches(product, reserved, now, curlShip);
  const selected = new Set(ids);
  if (!selected.size || selected.size > matches.limit || selected.size !== ids.length) return null;
  // The server's canonical order also makes a reordered review produce the same digest.
  const destinations = matches.destinations.filter(row => row.state === 'ready' && selected.has(row.id));
  if (destinations.length !== selected.size) return null;
  const identity = campaignProductIdentity(product.data.website);
  const snapshot = {
    productId: product.id,
    revision: product.revision,
    packageId: product.package_id,
    product: product.data,
    host: identity.host,
    canonicalWebsite: identity.canonical,
    rulesVersion: MATCH_RULES_VERSION,
    catalogueVersion,
    mode: 'simulation-only' as const,
    destinations: destinations.map(row => ({ ...row, guide: getPublicGuide(row.id) })),
  };
  return { snapshot, digest: digest(snapshot) };
}

export type DirectoryBatchReview = NonNullable<ReturnType<typeof reviewDirectoryBatch>>;
export type DirectoryBatchSnapshot = DirectoryBatchReview['snapshot'];
export type DirectoryBatch = DirectoryBatchReview & {
  id: string;
  campaign_product_id: string;
  product_revision: number;
  approved_at: string;
  cancelled_at: string | null;
};
