import { createClient } from '@supabase/supabase-js';
import { getPopulatedCategories, type PopulatedCategory } from '@/lib/catalog';
import { supabasePublicConfiguration } from '@/lib/auth/config';
import { currentLaunchWeekStart } from '@/lib/launch-week-preview';
import { readWeeklyVoteResults } from '@/lib/products/weekly-votes';
import type { CatalogFilters, PricingModel, Product } from '@/types/product';

const AVATAR_COLORS = ['sage', 'peach', 'lavender', 'blue', 'yellow', 'pink'] as const;
const VALID_PRICINGS = new Set<PricingModel>(['Free', 'Freemium', 'Paid', 'Open source']);

interface PublicProductRow {
  id: string;
  slug: string;
  website_url?: string;
  name: string;
  tagline: string;
  description: string;
  audience: string;
  features: string[] | null;
  pricing: string;
  platform: string;
  completed_test_count: number;
  outbound_click_count: number;
  published_at: string | null;
  is_sample: boolean;
  profiles?: { display_name?: string | null } | Array<{ display_name?: string | null }> | null;
  product_categories?: Array<{ category_slug?: string | null }> | null;
}

export interface HomepageCatalogData {
  products: Product[];
  populatedCategories: PopulatedCategory[];
}

function uncachedFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  return fetch(input, { ...init, cache: 'no-store', signal: init?.signal ?? AbortSignal.timeout(5000) });
}

function pickAvatarColor(slug: string): string {
  let hash = 0;
  for (let idx = 0; idx < slug.length; idx += 1) {
    hash = (hash * 31 + slug.charCodeAt(idx)) | 0;
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function normalizeRow(row: PublicProductRow): Product | null {
  if (row.is_sample || !row.published_at) return null;
  const pricing: PricingModel = VALID_PRICINGS.has(row.pricing as PricingModel)
    ? (row.pricing as PricingModel)
    : 'Free';
  const profileObj = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
  const maker = profileObj?.display_name?.trim() || 'Independent maker';
  const cats = (row.product_categories ?? [])
    .map(item => item.category_slug?.trim() ?? '')
    .filter(Boolean);

  return {
    id: row.id,
    slug: row.slug,
    website_url: row.website_url,
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    audience: row.audience,
    features: Array.isArray(row.features) ? row.features : [],
    categories: cats,
    pricing,
    platform: row.platform,
    maker,
    color: pickAvatarColor(row.slug),
    completed_test_count: Number.isFinite(row.completed_test_count) ? row.completed_test_count : 0,
    outbound_click_count: Number.isFinite(row.outbound_click_count) ? row.outbound_click_count : 0,
    published_at: row.published_at,
    is_sample: false,
  };
}

export function filterGenuineProducts(items: readonly Product[], filters: CatalogFilters): Product[] {
  const query = filters.query.trim().toLowerCase();
  return items
    .filter(
      product =>
        !product.is_sample &&
        (!query || `${product.name} ${product.tagline} ${product.description}`.toLowerCase().includes(query)) &&
        (!filters.category || product.categories.includes(filters.category)) &&
        (!filters.pricing || product.pricing === filters.pricing),
    )
    .sort((a, b) => {
      const count =
        filters.sort === 'most-tested'
          ? b.completed_test_count - a.completed_test_count
          : filters.sort === 'needs-feedback'
            ? a.completed_test_count - b.completed_test_count
            : 0;
      return count || Date.parse(b.published_at) - Date.parse(a.published_at) || a.id.localeCompare(b.id);
    });
}

export function buildHomepageCatalog(items: readonly Product[], filters: CatalogFilters): HomepageCatalogData {
  const genuineOnly = items.filter(product => !product.is_sample);
  return {
    products: filterGenuineProducts(genuineOnly, filters),
    populatedCategories: getPopulatedCategories(genuineOnly, 6),
  };
}

/**
 * Fetches genuine non-sample published products via anon RLS.
 * Returns empty results cleanly if Supabase is unconfigured or zero genuine products are published.
 */
export async function getGenuineHomepageCatalog(
  filters: CatalogFilters,
  slug?: string,
  launchWeekStart?: string,
): Promise<HomepageCatalogData> {
  const configuration = supabasePublicConfiguration();
  if (!configuration) {
    return { products: [], populatedCategories: [] };
  }

  try {
    const supabase = createClient(configuration.url, configuration.key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { fetch: uncachedFetch },
    });
    const nowIso = new Date().toISOString();
    let query = supabase
      .from('products')
      .select(
        'id, slug, website_url, name, tagline, description, audience, features, pricing, platform, completed_test_count, outbound_click_count, published_at, is_sample, profiles(display_name), product_categories(category_slug)',
      )
      .eq('status', 'published')
      .eq('is_sample', false)
      .lte('published_at', nowIso)
      .order('published_at', { ascending: false })
      .limit(100);
    if (slug) query = query.eq('slug', slug);
    if (launchWeekStart) query = query.eq('launch_week_start', launchWeekStart);
    const { data, error } = await query;

    if (error || !Array.isArray(data)) {
      return { products: [], populatedCategories: [] };
    }

    const genuine = (data as PublicProductRow[])
      .map(normalizeRow)
      .filter((item): item is Product => item !== null);
    return buildHomepageCatalog(genuine, filters);
  } catch {
    return { products: [], populatedCategories: [] };
  }
}

export async function getCurrentLaunchBoard(): Promise<HomepageCatalogData> {
  const filters: CatalogFilters = { query: '', category: '', pricing: '', sort: 'newest', page: 1 };
  const weekStart = currentLaunchWeekStart();
  const [board, fullCatalog, results] = await Promise.all([
    getGenuineHomepageCatalog(filters, undefined, weekStart),
    getGenuineHomepageCatalog(filters),
    readWeeklyVoteResults(weekStart),
  ]);
  const byProduct = new Map(results?.map(result => [result.product_id, result]));
  const products = board.products.sort((a, b) =>
    (byProduct.get(a.id)?.rank_order ?? Number.MAX_SAFE_INTEGER) - (byProduct.get(b.id)?.rank_order ?? Number.MAX_SAFE_INTEGER),
  ).map(product => {
    const result = byProduct.get(product.id);
    return { ...product, weekly_vote_count: result?.vote_count, weekly_rank: result?.rank_order };
  });
  return { products, populatedCategories: fullCatalog.populatedCategories };
}
