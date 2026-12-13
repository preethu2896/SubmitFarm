import data from './public-data.json';

type Ratings = readonly [number | null, number | null];

export interface PublicDirectory {
  id: string;
  name: string;
  domain: string;
  website: string;
  categories: string[];
  packs: string;
  workflow: string;
  evidence: string;
  sources: string[];
  checked: string;
  submission?: string;
  accepts?: string;
  free?: string;
  paid?: string;
  backlink?: string;
  auth?: string;
  badge?: string;
  verification?: string;
  method?: string;
  permission?: string;
  approval?: string;
  logo?: { url: string; source: string; page: string };
}

export const publicDirectories: readonly PublicDirectory[] = data;
export const directoryCategories = [...new Set(data.flatMap(directory => directory.categories))].sort();

export const directoryWorkflows = {
  tested: 'Tested SubmitFarm MCP',
  'direct automation': 'Operator API or MCP',
  'draft assistance': 'Draft assistance',
  'owner-assisted submission': 'Owner submission',
  'manual-only': 'Manual submission',
  'shared intake': 'Shared intake',
  syndicated: 'Syndicated listing',
  unknown: 'Workflow unknown',
} as const;

export const directoryEvidence: Record<string, string> = {
  primary_sources_reviewed: 'Operator sources reviewed',
  intake_page_observed: 'Submission page observed',
  account_gate_observed: 'Account gate observed',
  intake_link_observed: 'Submission link observed',
  verification_gate_observed: 'Verification gate observed',
  homepage_observed: 'Official website observed',
  limited: 'Limited evidence',
};

export function workflowLabel(directory: PublicDirectory): string {
  return directoryWorkflows[directory.workflow as keyof typeof directoryWorkflows] ?? directoryWorkflows.unknown;
}

export function isTestedDirectory(directory: PublicDirectory): boolean {
  return directory.id === 'curlship';
}

export function getPublicDirectory(slug: string): PublicDirectory | undefined {
  return publicDirectories.find(directory => directory.id === slug);
}

function isRating(value: unknown): value is number | null {
  return value === null || typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100;
}

// This snapshot is supplied only to the deployment server. The public research projection contains no ratings.
function readRatings() {
  const value = process.env.DIRECTORY_RATING_SNAPSHOT;
  const ratings = new Map<string, Ratings>();
  if (!value) return { date: null, ratings };
  try {
    const decoded = JSON.parse(value) as { date?: unknown; ratings?: unknown } | null;
    if (!decoded || typeof decoded.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(decoded.date)
        || !decoded.ratings || typeof decoded.ratings !== 'object') {
      return { date: null, ratings };
    }
    for (const directory of publicDirectories) {
      if (!Object.hasOwn(decoded.ratings, directory.domain)) continue;
      const pair: unknown = (decoded.ratings as Record<string, unknown>)[directory.domain];
      if (Array.isArray(pair) && pair.length === 2 && isRating(pair[0]) && isRating(pair[1])) {
        ratings.set(directory.domain, [pair[0], pair[1]]);
      }
    }
    return { date: decoded.date, ratings };
  } catch {
    return { date: null, ratings };
  }
}

const snapshot = readRatings();
export const directoryRatingDate = snapshot.date;

export function getDirectoryRatings(directory: PublicDirectory): Ratings {
  return snapshot.ratings.get(directory.domain) ?? [null, null];
}

type SearchParams = Record<string, string | string[] | undefined>;
const pageSize = 20;
export const pricingFilters = ['Free option', 'Paid option listed', 'Unknown'] as const;
export const sortOptions = {
  name: 'Name A–Z',
  dr4: 'DR4 highest',
  dr3: 'DR3 highest',
} as const;

const legacyCategories: Record<string, string> = {
  'Launch platform': 'Startup launches',
  'Startup directory': 'Startup launches',
  'Software directory': 'General software',
  'AI directory': 'AI tools',
};

export function searchPublicDirectories(params: SearchParams) {
  const query = typeof params.q === 'string' ? params.q.trim().slice(0, 120) : '';
  const categoryValue = params.category ?? params.kind;
  const category = typeof categoryValue === 'string'
    ? (Object.hasOwn(legacyCategories, categoryValue) ? legacyCategories[categoryValue] : categoryValue.slice(0, 60))
    : '';
  const price = typeof params.pricing === 'string' && pricingFilters.some(value => value === params.pricing)
    ? params.pricing : '';
  const method = typeof params.method === 'string' && (
    Object.hasOwn(directoryWorkflows, params.method) || params.method === 'api' || params.method === 'browser'
  ) ? params.method : '';
  const sort = params.sort === 'dr4' || params.sort === 'dr3' ? params.sort : 'name';
  const wantedPage = typeof params.page === 'string' && /^\d{1,4}$/.test(params.page) ? Number(params.page) : 1;
  const keyword = query.toLowerCase();
  const matching = publicDirectories.filter(directory => {
    if (keyword && ![directory.name, directory.domain, directory.accepts, ...directory.categories]
      .some(value => value?.toLowerCase().includes(keyword))) return false;
    if (category && !directory.categories.includes(category)) return false;
    if (price && directory.packs !== price) return false;
    if (method === 'tested' || method === 'api') return isTestedDirectory(directory);
    if (method === 'browser') return directory.workflow === 'owner-assisted submission' || directory.workflow === 'manual-only';
    return !method || directory.workflow === method;
  });
  matching.sort((a, b) => {
    if (sort !== 'name') {
      const model = sort === 'dr4' ? 1 : 0;
      const difference = (getDirectoryRatings(b)[model] ?? -1) - (getDirectoryRatings(a)[model] ?? -1);
      if (difference) return difference;
    }
    return a.name.localeCompare(b.name, 'en') || a.id.localeCompare(b.id, 'en');
  });
  const count = matching.length;
  const pageCount = Math.max(1, Math.ceil(count / pageSize));
  const page = Math.max(1, Math.min(wantedPage, pageCount));
  const start = (page - 1) * pageSize;
  const entries = matching.slice(start, start + pageSize);

  function pageLink(next: number): string {
    const search = new URLSearchParams();
    if (query) search.set('q', query);
    if (category) search.set('category', category);
    if (price) search.set('pricing', price);
    if (method) search.set('method', method);
    if (sort !== 'name') search.set('sort', sort);
    if (next !== 1) search.set('page', String(next));
    return search.size ? `/directories?${search}` : '/directories';
  }

  return { entries, count, page, pageCount, query, category, price, method, sort, pageLink };
}
