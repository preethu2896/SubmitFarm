import { categories } from '@/lib/catalog';
import { isIP } from 'node:net';
import { directoryOffers } from '@/lib/offers';
import { canonicalProductUrl } from '@/lib/products/canonical-url';
import { getDirectory } from './catalog';
import { publicDirectories, type PublicDirectory } from './public-catalog';
import { getPublicGuide } from './public-guides';
import type { CampaignProduct } from './campaign-products';

export const MATCH_RULES_VERSION = 'b19-v1';
const evidenceMaxAgeDays = 30;
const evidenceDay = 86_400_000;
const broad = 'software';

type PathPolicy = {
  fit: typeof broad | readonly string[];
  audience?: readonly string[];
  actions: readonly string[];
  mode: 'verified-api' | 'owner' | 'needs-verification';
};

// These eligibility and action rules come from the matching catalogue record and public guide.
// A guide for a draft or owner path is never sufficient to mark it executable.
const policy: Record<string, PathPolicy> = {
  curlship: { fit: broad, mode: 'verified-api', actions: ['Provide an owner-approved contact email before a future submission.'] },
  'startupbase-io': { fit: broad, audience: ['startup', 'startups', 'saas'], mode: 'owner', actions: ['Confirm startup or SaaS eligibility, sign in and choose Free after review.', 'Prepare a logo and screenshot.'] },
  'peerpush-com': { fit: broad, audience: ['startup', 'startups', 'saas'], mode: 'owner', actions: ['Sign in and review the prefilled listing before using the Free queue.'] },
  'buildvoyage-com': { fit: broad, audience: ['indie', 'saas'], mode: 'owner', actions: ['Confirm the product meets the indie or micro-SaaS criteria. A maker or teammate submits and confirms by email if required.'] },
  'nicklaunches-com': { fit: broad, mode: 'owner', actions: ['Sign in, review the draft and verify whether Free requires a badge.'] },
  'awesome-tools': { fit: ['developer-tools', 'artificial-intelligence'], mode: 'needs-verification', actions: ['Confirm Free tier eligibility and approve any required reciprocal link.'] },
  'tools-rodeo': { fit: broad, mode: 'owner', actions: ['Sign in with Google and submit the Free listing yourself.'] },
  'product-hunt': { fit: broad, mode: 'owner', actions: ['Confirm launch readiness, sign in, verify your email, review launch assets and authorize the specific launch.'] },
  saashub: { fit: broad, mode: 'owner', actions: ['Confirm this is a released English-language product on its own domain. Submit manually.'] },
  'tools-launchllama-co': { fit: broad, mode: 'owner', actions: ['Sign in, review the draft and complete the documented badge and community requirements.'] },
};

const sharedIntakes: Record<string, string> = {
  capterra: 'g2',
  'slashdot-org': 'sourceforge',
};
const catalogueById = new Map(publicDirectories.map(directory => [directory.id, directory]));

const ziporaListing = 'https://curlship.com/l/15794';

export type MatchState = 'ready' | 'owner-assisted' | 'needs-verification' | 'ineligible' | 'duplicate' | 'researched';
export type CurlShipListingCheck = { status: 'no-match' | 'unknown' } | { status: 'listed'; id: number };
export type MatchRow = {
  id: string;
  name: string;
  intake: string;
  state: MatchState;
  reason: string;
  fee: string;
  method: string;
  permission: string;
  actions: readonly string[];
  guideVersion: string | null;
  checked: string;
  sources: readonly string[];
  listing?: string;
};

export function campaignProductIdentity(website: string) {
  return {
    canonical: canonicalProductUrl(website),
    host: new URL(website).hostname.toLowerCase().replace(/\.$/, '').replace(/^www\./, ''),
  };
}

export function intakeKey(directory: PublicDirectory) {
  const id = sharedIntakes[directory.id] ?? directory.id;
  const primary = catalogueById.get(id);
  return primary?.submission ? canonicalProductUrl(primary.submission) : id;
}

export function campaignMatches(product: CampaignProduct, reserved: ReadonlySet<string>, now: Date, curlShip: CurlShipListingCheck) {
  const identity = campaignProductIdentity(product.data.website);
  const category = categories.find(item => item.slug === product.data.category);
  const audience = new Set(product.data.audience.toLowerCase().match(/[a-z0-9]+/g) ?? []);
  const publicHostname = identity.host.includes('.') && !isIP(identity.host) &&
    !/\.(?:example|invalid|local|localhost|internal|onion|test)$/.test(identity.host);
  const limit = directoryOffers.find(offer => offer.id === product.package_id)?.count ?? 0;
  const rows = publicDirectories.map(directory => {
    const scope = policy[directory.id];
    const guide = getPublicGuide(directory.id);
    const intake = intakeKey(directory);
    const base = {
      id: directory.id, name: directory.name, intake,
      fee: directory.free ?? directory.paid ?? 'Unknown',
      method: directory.method ?? 'Unknown',
      permission: directory.permission ?? 'Unconfirmed',
      actions: scope?.actions ?? [directory.auth, directory.verification, directory.badge].filter((fact): fact is string => Boolean(fact)),
      guideVersion: guide?.version ?? null, checked: directory.checked, sources: directory.sources,
    };
    const classify = (state: MatchState, reason: string, score = 0, listing?: string) => ({
      row: { ...base, state, reason, ...(listing ? { listing } : {}) },
      score,
    });

    if (directory.id === 'curlship' && (identity.canonical === 'zipora.online' || identity.host === 'zipora.online')) {
      return classify('duplicate', 'Zipora already has a verified CurlShip listing.', 0, ziporaListing);
    }
    if (directory.id === 'curlship' && curlShip.status === 'listed') {
      return classify('duplicate', 'The public CurlShip catalogue already lists this website.', 0, `https://curlship.com/l/${curlShip.id}`);
    }
    if (reserved.has(intake)) return classify('duplicate', 'This intake is already in an approved batch or awaiting reconciliation for this website.');
    if (sharedIntakes[directory.id]) {
      const lead = catalogueById.get(sharedIntakes[directory.id]);
      return classify('duplicate', `Shares an intake with ${lead?.name ?? 'another directory'}. Use the primary directory to avoid submitting twice.`);
    }
    if (directory.packs === 'Paid option listed' && !directory.free) return classify('ineligible', 'Only a paid option is evidenced.');
    if (!scope || !guide) return classify('researched', 'Research is available. This destination has no reviewed B19 matching policy.');
    const age = now.getTime() - Date.parse(directory.checked);
    if (!Number.isFinite(age) || age < 0 || age >= evidenceMaxAgeDays * evidenceDay) {
      return classify('needs-verification', 'The operator evidence needs a freshness review.');
    }
    if (!directory.submission || !directory.free) return classify('needs-verification', 'A free intake could not be confirmed.');
    if (!category) return classify('needs-verification', 'Add a category to the saved product before matching eligibility.');
    const narrowFit = scope.fit !== broad;
    if (narrowFit && !scope.fit.includes(category.slug)) return classify('ineligible', 'The reviewed category is outside the verified intake criteria.');
    const audienceFit = scope.audience?.some(term => audience.has(term)) ?? false;
    const fit = (narrowFit ? 4 : 2) + Number(audienceFit);
    const categoryReason = narrowFit ? `The intake accepts ${category.name.toLowerCase()} products.` : 'The operator accepts this broad software or product category.';
    const fitReason = categoryReason + (audienceFit ? ' Your stated audience overlaps with its published criteria.' : '');
    if (scope.mode === 'owner') return classify('owner-assisted', fitReason + ' An owner step is required.', fit);
    if (scope.mode === 'needs-verification' || getDirectory(directory.id)?.status !== 'verified-api') {
      return classify('needs-verification', fitReason + ' The free route or its requirements need owner verification.', fit);
    }
    if (!publicHostname || new URL(product.data.website).protocol !== 'https:') {
      return classify('needs-verification', 'The maintained API guide requires a canonical public HTTPS website.', fit);
    }
    if (curlShip.status === 'unknown') return classify('needs-verification', 'The public catalogue duplicate check is temporarily unavailable.', fit);
    return classify('ready', fitReason + ' The free API route has a maintained guide and was tested.', fit);
  });
  const prioritized: MatchState[] = ['ready', 'owner-assisted', 'needs-verification', 'duplicate', 'ineligible', 'researched'];
  rows.sort((a, b) => prioritized.indexOf(a.row.state) - prioritized.indexOf(b.row.state) ||
    b.score - a.score || b.row.checked.localeCompare(a.row.checked) || a.row.id.localeCompare(b.row.id));
  const uniqueReady = new Set<string>();
  const destinations: MatchRow[] = rows.map(({ row }) => {
    if (row.state !== 'ready') return row;
    if (uniqueReady.has(row.intake)) return { ...row, state: 'duplicate', reason: 'A higher-ranked directory uses the same intake.' };
    uniqueReady.add(row.intake);
    return row;
  });
  return { destinations, limit, readyCount: uniqueReady.size, catalogueCount: publicDirectories.length };
}
