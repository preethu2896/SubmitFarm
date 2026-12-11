import { isPublicWebUrl } from '@/lib/drafts';

export const RESERVED_PRODUCT_SLUGS: ReadonlySet<string> = new Set([
  'admin',
  'api',
  'auth',
  'login',
  'signin',
  'signup',
  'submit',
  'dashboard',
  'products',
  'product',
  'categories',
  'category',
  'tags',
  'tag',
  'tech-stack',
  'founders',
  'countries',
  'compare',
  'directories',
  'submit-to-directories',
  'directory-service',
  'resources',
  'submission-guide',
  'directory-submission',
  'tools',
  'alternatives',
  'blog',
  'research',
  'how-it-works',
  'rules',
  'questions',
  'faq',
  'pricing',
  'contact',
  'about',
  'privacy',
  'terms',
  'refunds',
  'refund-policy',
  'cookies',
  'llms-txt',
  'ai-txt',
  'sitemap',
  'robots',
  'upcoming',
  'recent',
  'top',
  'weeks',
  'today',
  'mcp',
  'test-drive',
  'submitfarm',
  'support',
  'help',
  'new',
  'edit',
  'create',
  'delete',
  'null',
  'undefined',
]);

export const PRODUCT_SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Normalizes arbitrary input into lowercase hyphenated slug characters. */
export function normalizeProductSlug(raw: string): string {
  return raw
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100)
    .replace(/-+$/g, '');
}

export function isReservedProductSlug(slug: string): boolean {
  return RESERVED_PRODUCT_SLUGS.has(slug.trim().toLowerCase());
}

export interface SlugValidationResult {
  valid: boolean;
  normalized: string;
  reason?: 'empty' | 'length' | 'format' | 'reserved';
  message?: string;
}

export function validateProductSlug(raw: string): SlugValidationResult {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) {
    return {
      valid: false,
      normalized: '',
      reason: 'empty',
      message: 'Enter a page address slug (2–100 lowercase letters, numbers, and hyphens).',
    };
  }
  const normalized = normalizeProductSlug(trimmed);
  if (!PRODUCT_SLUG_PATTERN.test(trimmed)) {
    return {
      valid: false,
      normalized,
      reason: 'format',
      message: 'Use only lowercase letters, numbers, and single hyphens between words.',
    };
  }
  if (trimmed.length < 2 || trimmed.length > 100) {
    return {
      valid: false,
      normalized,
      reason: 'length',
      message: 'Page address must be between 2 and 100 characters.',
    };
  }
  if (isReservedProductSlug(trimmed)) {
    return {
      valid: false,
      normalized,
      reason: 'reserved',
      message: 'That page address is reserved. Choose another slug.',
    };
  }
  return { valid: true, normalized: trimmed };
}

/** Normalizes a public product URL into a lowercase duplicate-detection key (stripping `www.`, default ports, query/hash, and trailing slashes). */
export function canonicalProductUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!isPublicWebUrl(trimmed)) {
    throw new Error('INVALID_PRODUCT_URL');
  }
  const parsed = new URL(trimmed);
  const host = parsed.hostname.toLowerCase().replace(/\.$/, '').replace(/^www\./, '');
  const isDefaultPort =
    !parsed.port ||
    (parsed.protocol === 'http:' && parsed.port === '80') ||
    (parsed.protocol === 'https:' && parsed.port === '443');
  const portPart = isDefaultPort ? '' : `:${parsed.port}`;
  const pathPart = parsed.pathname.replace(/\/+$/, '').toLowerCase();
  const key = `${host}${portPart}${pathPart}`;
  if (key.length < 3 || key.length > 2048 || /\s/.test(key)) {
    throw new Error('INVALID_PRODUCT_URL');
  }
  return key;
}

/** Builds a schema-valid non-reserved slug (`^[a-z0-9]+(-[a-z0-9]+)*$`, length 2..100) from product name or hostname. */
export function slugifyProductName(name: string, fallbackWebsiteUrl: string): string {
  let base = normalizeProductSlug(name);
  if (base.length < 2) {
    try {
      const host = new URL(fallbackWebsiteUrl).hostname.toLowerCase().replace(/^www\./, '');
      base = normalizeProductSlug(host);
    } catch {
      base = '';
    }
  }
  if (base.length < 2) {
    base = 'product-launch';
  }
  let clipped = base.slice(0, 90).replace(/-+$/g, '') || 'product-launch';
  if (isReservedProductSlug(clipped)) {
    clipped = `${clipped.slice(0, 82)}-product`;
  }
  return clipped;
}

/** Chooses a non-colliding, non-reserved product slug from a base slug and taken set. */
export function allocateUniqueSlug(baseSlug: string, existingSlugs: Set<string>): string {
  let clean = baseSlug.slice(0, 90).replace(/-+$/g, '') || 'product-launch';
  if (isReservedProductSlug(clean)) {
    clean = `${clean.slice(0, 82)}-product`;
  }
  if (!existingSlugs.has(clean) && !isReservedProductSlug(clean)) return clean;
  for (let i = 2; i < 1000; i += 1) {
    const candidate = `${clean.slice(0, 92)}-${i}`;
    if (!existingSlugs.has(candidate) && !isReservedProductSlug(candidate)) return candidate;
  }
  return `${clean.slice(0, 86)}-${Date.now().toString(36)}`;
}
