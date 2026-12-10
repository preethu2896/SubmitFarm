import { createClient } from '@supabase/supabase-js';
import { supabasePublicConfiguration } from '@/lib/auth/config';
import { absoluteUrl } from '@/lib/site';

export type BadgeTheme = 'light' | 'dark';
export type BadgeType = 'featured' | 'first' | 'second' | 'third';

export const BADGE_THEMES: readonly BadgeTheme[] = ['light', 'dark'];
export const BADGE_TYPES: readonly BadgeType[] = ['featured', 'first', 'second', 'third'];
export const BADGE_WIDTH = 220;
export const BADGE_HEIGHT = 48;

const BADGE_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const BADGE_ASSET_FILES: Record<BadgeType, Record<BadgeTheme, string>> = {
  featured: {
    light: 'featured-light.png',
    dark: 'featured-dark.png',
  },
  first: {
    light: 'first-place-light.png',
    dark: 'first-place-dark.png',
  },
  second: {
    light: 'second-place-light.png',
    dark: 'second-place-dark.png',
  },
  third: {
    light: 'third-place-light.png',
    dark: 'third-place-dark.png',
  },
};

export interface VerifiedBadgeProduct {
  id: string;
  slug: string;
  name: string;
  verifiedWinnerRank: 1 | 2 | 3 | null;
}

export type BadgeLookupResult =
  | { status: 'found'; product: VerifiedBadgeProduct }
  | { status: 'not_found' }
  | { status: 'unavailable' };

export type BadgeEligibilityOutcome =
  | { allowed: true; product: VerifiedBadgeProduct; filename: string }
  | { allowed: false; httpStatus: 403 | 404 | 503; message: string };

export function parseBadgeTheme(raw: string | null | undefined): BadgeTheme | null {
  if (raw === undefined || raw === null || raw.trim() === '') return 'light';
  const normalized = raw.trim().toLowerCase();
  return normalized === 'light' || normalized === 'dark' ? normalized : null;
}

export function parseBadgeType(raw: string | null | undefined): BadgeType | null {
  if (raw === undefined || raw === null || raw.trim() === '') return 'featured';
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'featured' || normalized === 'first' || normalized === 'second' || normalized === 'third') {
    return normalized;
  }
  return null;
}

export function isValidBadgeSlug(slug: string): boolean {
  const normalized = slug.trim().toLowerCase();
  return normalized.length >= 1 && normalized.length <= 64 && BADGE_SLUG_PATTERN.test(normalized);
}

export function requiredRankForBadgeType(type: BadgeType): 1 | 2 | 3 | null {
  if (type === 'first') return 1;
  if (type === 'second') return 2;
  if (type === 'third') return 3;
  return null;
}

export function badgeTypeLabel(type: BadgeType): string {
  switch (type) {
    case 'first':
      return '#1 Product of the Week on SubmitFarm';
    case 'second':
      return '#2 Product of the Week on SubmitFarm';
    case 'third':
      return '#3 Product of the Week on SubmitFarm';
    default:
      return 'Featured on SubmitFarm';
  }
}

export function badgeAltText(productName: string, type: BadgeType): string {
  const cleanName = productName.trim() || 'Product';
  return `${cleanName} — ${badgeTypeLabel(type)}`;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeMarkdownText(value: string): string {
  return value.replaceAll('[', '\\[').replaceAll(']', '\\]');
}

export function buildBadgeTargetUrl(slug: string): string {
  return absoluteUrl(`/products/${encodeURIComponent(slug.trim().toLowerCase())}`);
}

export function buildBadgeImageUrl(slug: string, theme: BadgeTheme = 'light', type: BadgeType = 'featured'): string {
  const cleanSlug = encodeURIComponent(slug.trim().toLowerCase());
  return `${absoluteUrl(`/api/badge/${cleanSlug}`)}?theme=${theme}&type=${type}`;
}

export function buildBadgeHtmlSnippet({
  slug,
  productName,
  theme = 'light',
  type = 'featured',
}: {
  slug: string;
  productName: string;
  theme?: BadgeTheme;
  type?: BadgeType;
}): string {
  const href = escapeHtmlAttr(buildBadgeTargetUrl(slug));
  const src = escapeHtmlAttr(buildBadgeImageUrl(slug, theme, type));
  const alt = escapeHtmlAttr(badgeAltText(productName, type));
  return `<a href="${href}" target="_blank" rel="noopener noreferrer"><img src="${src}" alt="${alt}" width="${BADGE_WIDTH}" height="${BADGE_HEIGHT}" /></a>`;
}

export function buildBadgeMarkdownSnippet({
  slug,
  productName,
  theme = 'light',
  type = 'featured',
}: {
  slug: string;
  productName: string;
  theme?: BadgeTheme;
  type?: BadgeType;
}): string {
  const href = buildBadgeTargetUrl(slug);
  const src = buildBadgeImageUrl(slug, theme, type);
  const alt = escapeMarkdownText(badgeAltText(productName, type));
  return `[![${alt}](${src})](${href})`;
}

/**
 * Looks up a genuine published non-sample product via Supabase anon RLS.
 * Weekly winner achievements remain `null` until verified B11 weekly results exist.
 */
export async function lookupPublishedBadgeProduct(slug: string): Promise<BadgeLookupResult> {
  const configuration = supabasePublicConfiguration();
  if (!configuration) {
    return { status: 'unavailable' };
  }

  try {
    const supabase = createClient(configuration.url, configuration.key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
    });
    const nowIso = new Date().toISOString();
    const { data, error } = await supabase
      .from('products')
      .select('id, slug, name')
      .eq('slug', slug.trim().toLowerCase())
      .eq('status', 'published')
      .eq('is_sample', false)
      .lte('published_at', nowIso)
      .maybeSingle();

    if (error) {
      return { status: 'unavailable' };
    }
    if (!data) {
      return { status: 'not_found' };
    }

    return {
      status: 'found',
      product: {
        id: String(data.id),
        slug: String(data.slug),
        name: String(data.name),
        // B11 weekly winner rankings are not yet live; never fabricate achievements.
        verifiedWinnerRank: null,
      },
    };
  } catch {
    return { status: 'unavailable' };
  }
}

export async function authorizeBadgeRequest({
  slug,
  theme,
  type,
  lookup = lookupPublishedBadgeProduct,
}: {
  slug: string;
  theme: BadgeTheme;
  type: BadgeType;
  lookup?: (slug: string) => Promise<BadgeLookupResult>;
}): Promise<BadgeEligibilityOutcome> {
  const result = await lookup(slug);
  if (result.status === 'unavailable') {
    return {
      allowed: false,
      httpStatus: 503,
      message: 'Badge verification is currently unavailable.',
    };
  }
  if (result.status === 'not_found') {
    return {
      allowed: false,
      httpStatus: 404,
      message: 'Badge is available only for genuine published products.',
    };
  }

  const requiredRank = requiredRankForBadgeType(type);
  if (requiredRank !== null && result.product.verifiedWinnerRank !== requiredRank) {
    return {
      allowed: false,
      httpStatus: 403,
      message: 'Winner badges are unavailable until verified weekly achievements exist.',
    };
  }

  return {
    allowed: true,
    product: result.product,
    filename: BADGE_ASSET_FILES[type][theme],
  };
}
