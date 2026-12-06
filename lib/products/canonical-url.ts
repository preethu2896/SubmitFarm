import { isPublicWebUrl } from '@/lib/drafts';

/** Normalizes a public product URL into a lowercase duplicate-detection key (stripping `www.`, default ports, query/hash, and trailing slashes). */
export function canonicalProductUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!isPublicWebUrl(trimmed)) {
    throw new Error('INVALID_PRODUCT_URL');
  }
  const parsed = new URL(trimmed);
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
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

/** Builds a schema-valid slug (`^[a-z0-9]+(-[a-z0-9]+)*$`, length 2..100) from product name or hostname. */
export function slugifyProductName(name: string, fallbackWebsiteUrl: string): string {
  const normalizedName = name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');

  let base = normalizedName;
  if (base.length < 2) {
    try {
      const host = new URL(fallbackWebsiteUrl).hostname.toLowerCase().replace(/^www\./, '');
      base = host.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').replace(/-{2,}/g, '-');
    } catch {
      base = '';
    }
  }
  if (base.length < 2) {
    base = 'product-launch';
  }
  return base.slice(0, 90).replace(/-+$/g, '') || 'product-launch';
}

/** Chooses a non-colliding product slug from a base slug and taken set. */
export function allocateUniqueSlug(baseSlug: string, existingSlugs: Set<string>): string {
  const clean = baseSlug.slice(0, 90).replace(/-+$/g, '') || 'product';
  if (!existingSlugs.has(clean)) return clean;
  for (let i = 2; i < 1000; i += 1) {
    const candidate = `${clean.slice(0, 92)}-${i}`;
    if (!existingSlugs.has(candidate)) return candidate;
  }
  return `${clean.slice(0, 86)}-${Date.now().toString(36)}`;
}
