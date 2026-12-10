import { isPublicWebUrl, type PlatformOption, type SocialLinks } from '@/lib/drafts';
import type { PricingModel } from '@/types/product';
import { slugifyProductName } from '@/lib/products/canonical-url';
import {
  detectPlatforms,
  detectTechnologies,
  extractAudienceAndAlternatives,
  extractSocialLinks,
  inferCategories,
  inferPricing,
} from '@/lib/scraper/infer';

export type ExtractionStatus = 'ok' | 'partial' | 'spa_shell' | 'bot_blocked';
export type ProvenanceKind = 'imported' | 'suggested';

export interface ScrapedMetadata {
  title: string | null;
  tagline: string | null;
  description: string | null;
  favicon: string | null;
  ogImage: string | null;
  logo: string | null;
  screenshots: string[];
  technologies: string[];
  socialLinks: SocialLinks;
  categories: string[];
  pricing: PricingModel | null;
  platforms: PlatformOption[];
  audience: string | null;
  alternatives: string | null;
  suggestedSlug: string | null;
  manifestUrl: string | null;
  secondaryUrls: string[];
  visibleCorpus: string;
  productCopy: string;
  jsonLdOffers: Array<{ price?: string | number | null }>;
  jsonLdCategories: string[];
  jsonLdAudiences: string[];
  jsonLdOsValues: string[];
  anchorHrefs: string[];
  extractionStatus: ExtractionStatus;
  spaShellDetected: boolean;
  warnings: string[];
  provenance: Record<string, ProvenanceKind>;
}

const namedEntities: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  rsquo: '’',
  lsquo: '‘',
  ldquo: '“',
  rdquo: '”',
  middot: '·',
  bull: '•',
  copy: '©',
};

export function decodeHtmlEntities(input: string): string {
  return input.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    const lower = code.toLowerCase();
    if (lower in namedEntities) return namedEntities[lower];
    if (lower.startsWith('#x')) {
      const value = Number.parseInt(lower.slice(2), 16);
      return Number.isFinite(value) && value > 0 && value <= 0x10ffff ? String.fromCodePoint(value) : match;
    }
    if (lower.startsWith('#')) {
      const value = Number.parseInt(lower.slice(1), 10);
      return Number.isFinite(value) && value > 0 && value <= 0x10ffff ? String.fromCodePoint(value) : match;
    }
    return match;
  });
}

function normalizeText(value: string | null | undefined): string | null {
  if (!value) return null;
  const cleaned = decodeHtmlEntities(value).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return cleaned.length > 0 ? cleaned : null;
}

function clamp(value: string | null, max: number): string | null {
  if (!value) return null;
  return value.length <= max ? value : `${value.slice(0, max - 1).trimEnd()}…`;
}

function parseAttributes(tag: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const regex = /([a-zA-Z_:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(tag)) !== null) {
    const key = match[1].toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? '';
    attrs[key] = val;
  }
  return attrs;
}

export function resolvePublicAssetUrl(candidate: string | null | undefined, baseUrl: string): string | null {
  if (!candidate) return null;
  const trimmed = decodeHtmlEntities(candidate).trim();
  if (!trimmed || trimmed.length > 2048 || trimmed.startsWith('data:')) return null;
  try {
    const resolved = new URL(trimmed, baseUrl).toString();
    return resolved.length <= 2048 && isPublicWebUrl(resolved) ? resolved : null;
  } catch {
    return null;
  }
}

function stripNonVisibleBlocks(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, ' ');
}

function cleanProductTitle(rawTitle: string | null, siteName: string | null): string | null {
  const candidate = rawTitle?.trim() || siteName?.trim() || null;
  if (!candidate) return null;

  const strippedPrefix = candidate.replace(/^welcome to\s+/i, '').trim();
  if (/^(home|homepage|official website|official site|welcome)$/i.test(strippedPrefix)) {
    return clamp(siteName && siteName !== candidate ? siteName : null, 60);
  }
  const separators = [' — ', ' – ', ' | ', ' - ', ' · ', ': '];
  for (const sep of separators) {
    const idx = strippedPrefix.indexOf(sep);
    if (idx >= 2 && idx <= 60) {
      const left = strippedPrefix.slice(0, idx).trim();
      const right = strippedPrefix.slice(idx + sep.length).trim();
      // Prefer the explicit brand/product name when suffix says "Home" or equals og:site_name on right
      if (siteName && right.toLowerCase() === siteName.toLowerCase() && left.length <= 60) {
        return clamp(siteName, 60);
      }
      if (/^(home|homepage|official website|official site)$/i.test(left) && right.length >= 2) {
        return clamp(right, 60);
      }
      return left;
    }
  }
  return clamp(strippedPrefix, 60);
}

function deriveTagline(
  rawTitle: string | null,
  h1Text: string | null,
  productName: string | null,
  rawDesc: string | null,
): string | null {
  if (rawTitle) {
    for (const sep of [' — ', ' – ', ' | ', ' - ', ' · ', ': ']) {
      const idx = rawTitle.indexOf(sep);
      if (idx >= 2 && idx <= 60) {
        const tail = rawTitle.slice(idx + sep.length).trim();
        if (
          tail.length >= 5 &&
          tail.length <= 120 &&
          tail.toLowerCase() !== (productName ?? '').toLowerCase() &&
          !/^(home|homepage|official website)$/i.test(tail)
        ) {
          return tail;
        }
      }
    }
  }
  if (
    h1Text &&
    h1Text.length >= 10 &&
    h1Text.length <= 120 &&
    h1Text.toLowerCase() !== (productName ?? '').toLowerCase()
  ) {
    return h1Text;
  }
  if (!rawDesc) return null;
  const sentence = rawDesc.split(/(?<=[.!?])\s+/)[0]?.trim() || rawDesc;
  return clamp(sentence, 120);
}

interface ParsedJsonLd {
  names: string[];
  descriptions: string[];
  logos: string[];
  images: string[];
  screenshots: string[];
  categories: string[];
  osValues: string[];
  sameAs: string[];
  offers: Array<{ price?: string | number | null }>;
  audiences: string[];
}

function collectJsonLdNodes(node: unknown, out: ParsedJsonLd, depth = 0): void {
  if (!node || depth > 6) return;
  if (Array.isArray(node)) {
    for (const item of node.slice(0, 20)) collectJsonLdNodes(item, out, depth + 1);
    return;
  }
  if (typeof node !== 'object') return;
  const rec = node as Record<string, unknown>;
  if (Array.isArray(rec['@graph'])) {
    collectJsonLdNodes(rec['@graph'], out, depth + 1);
  }

  const typesRaw = rec['@type'];
  const types = (Array.isArray(typesRaw) ? typesRaw : [typesRaw])
    .filter((t): t is string => typeof t === 'string')
    .map(t => t.toLowerCase());
  const isProductLike = types.some(t =>
    ['softwareapplication', 'webapplication', 'mobileapplication', 'product', 'website', 'organization'].includes(t),
  );

  if (isProductLike && typeof rec.name === 'string') out.names.push(rec.name);
  if (isProductLike && typeof rec.description === 'string') out.descriptions.push(rec.description);

  const readImageField = (val: unknown, target: string[]): void => {
    if (typeof val === 'string') target.push(val);
    else if (Array.isArray(val)) {
      for (const item of val.slice(0, 8)) readImageField(item, target);
    } else if (val && typeof val === 'object') {
      const obj = val as Record<string, unknown>;
      if (typeof obj.url === 'string') target.push(obj.url);
    }
  };
  readImageField(rec.logo, out.logos);
  readImageField(rec.image, out.images);
  readImageField(rec.screenshot, out.screenshots);

  const readStringList = (val: unknown, target: string[]): void => {
    if (typeof val === 'string') target.push(val);
    else if (Array.isArray(val)) {
      for (const item of val) {
        if (typeof item === 'string') target.push(item);
      }
    }
  };
  readStringList(rec.applicationCategory, out.categories);
  readStringList(rec.operatingSystem, out.osValues);
  readStringList(rec.sameAs, out.sameAs);

  if (rec.offers) {
    const offerList = Array.isArray(rec.offers) ? rec.offers : [rec.offers];
    for (const offer of offerList) {
      if (offer && typeof offer === 'object') {
        const offerObj = offer as Record<string, unknown>;
        if (typeof offerObj.price === 'string' || typeof offerObj.price === 'number') {
          out.offers.push({ price: offerObj.price });
        }
      }
    }
  }
  if (rec.audience && typeof rec.audience === 'object') {
    const aud = rec.audience as Record<string, unknown>;
    if (typeof aud.audienceType === 'string') out.audiences.push(aud.audienceType);
  }
}

function parseAllJsonLd(html: string): ParsedJsonLd {
  const result: ParsedJsonLd = {
    names: [],
    descriptions: [],
    logos: [],
    images: [],
    screenshots: [],
    categories: [],
    osValues: [],
    sameAs: [],
    offers: [],
    audiences: [],
  };
  const scriptRegex = /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  let count = 0;
  while ((match = scriptRegex.exec(html)) !== null && count < 8) {
    count += 1;
    const raw = match[1]?.trim();
    if (!raw || raw.length > 100_000) continue;
    try {
      const parsed = JSON.parse(raw) as unknown;
      collectJsonLdNodes(parsed, result);
    } catch {
      // Ignore malformed third-party JSON-LD blocks cleanly.
    }
  }
  return result;
}

export function detectBotBlock(
  statusCode: number,
  responseHeaders: Record<string, string | string[] | undefined>,
  html: string,
): boolean {
  const cfMitigated = responseHeaders['cf-mitigated'];
  const cfStr = Array.isArray(cfMitigated) ? cfMitigated.join(';') : cfMitigated ?? '';
  if (cfStr.toLowerCase().includes('challenge')) return true;

  if (statusCode === 403 || statusCode === 429 || statusCode === 503) {
    if (/just a moment|checking your browser|cf-challenge|turnstile|attention required|verify you are human|captcha/i.test(html)) {
      return true;
    }
  }
  return /id="challenge-form"|challenges\.cloudflare\.com\/turnstile/i.test(html);
}

function isLikelyContentScreenshot(urlStr: string, attrs: Record<string, string>): boolean {
  const url = new URL(urlStr);
  const cues = `${url.pathname} ${url.searchParams.get('url') ?? ''} ${attrs.alt ?? ''} ${attrs.class ?? ''}`;
  if (/(?:^|[^a-z0-9])(?:favicon|sprite|spacer|pixel|1x1|badge|avatar|emoji|icon|logo|wordmark|sponsor)(?=[^a-z0-9]|$)|\.(?:svg|ico|gif)(?=[?\s]|$)/i.test(cues)) {
    return false;
  }
  const width = Number(attrs.width);
  const height = Number(attrs.height);
  if ((width > 0 && width < 320) || (height > 0 && height < 180)) return false;
  return (width >= 320 && height >= 180) ||
    /\b(?:hero|screenshots?|cover|preview|dashboard|interface|product[- ]?(?:shot|image))(?=[_\W]|$)/i.test(cues);
}

const RELATED_PAGE_PATHS = {
  pricing: /^(?:pricing|plans|pricing-plans)$/,
  product: /^(?:features|product|how-it-works)$/,
  download: /^(?:download|downloads|apps)$/,
  about: /^(?:about|about-us)$/,
} as const;

export type RelatedPageKind = keyof typeof RELATED_PAGE_PATHS;

export function relatedPageKind(url: URL): RelatedPageKind | undefined {
  const segments = url.pathname.toLowerCase().split('/').filter(Boolean);
  if (segments.length === 2 && /^[a-z]{2}(?:-[a-z]{2})?$/.test(segments[0])) segments.shift();
  if (segments.length !== 1) return undefined;
  return (Object.keys(RELATED_PAGE_PATHS) as RelatedPageKind[])
    .find(kind => RELATED_PAGE_PATHS[kind].test(segments[0]));
}

export function extractMetadataFromHtml(
  html: string,
  finalUrl: string,
  responseHeaders: Record<string, string | string[] | undefined> = {},
): ScrapedMetadata {
  const cleanHtml = stripNonVisibleBlocks(html);
  const mainCopy = cleanHtml.replace(/<(head|nav|footer|aside)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ');
  const metas: Record<string, string> = {};
  const icons: Array<{ rel: string; href: string; sizes?: string }> = [];
  let manifestUrl: string | null = null;

  const metaRegex = /<meta\b[^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = metaRegex.exec(cleanHtml)) !== null) {
    const attrs = parseAttributes(match[0]);
    const key = (attrs.property || attrs.name || '').toLowerCase().trim();
    const content = attrs.content;
    if (key && content && !(key in metas)) {
      metas[key] = content;
    }
  }

  const linkRegex = /<link\b[^>]*>/gi;
  while ((match = linkRegex.exec(cleanHtml)) !== null) {
    const attrs = parseAttributes(match[0]);
    const rel = (attrs.rel || '').toLowerCase();
    if (!attrs.href) continue;
    if (rel.split(/\s+/).includes('manifest') && !manifestUrl) {
      manifestUrl = resolvePublicAssetUrl(attrs.href, finalUrl);
    } else if (rel.includes('icon') || rel === 'apple-touch-icon') {
      icons.push({ rel, href: attrs.href, sizes: attrs.sizes });
    }
  }

  const jsonLd = parseAllJsonLd(html);

  const titleMatch = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const rawTitleTag = normalizeText(titleMatch?.[1]);
  const ogTitle = normalizeText(metas['og:title'] || metas['twitter:title']);
  const siteName = normalizeText(metas['og:site_name'] || metas['application-name'] || jsonLd.names[0]);

  const headings: string[] = [];
  const headingRegex = /<h[12]\b[^>]*>([\s\S]*?)<\/h[12]>/gi;
  while ((match = headingRegex.exec(mainCopy)) !== null && headings.length < 8) {
    const txt = normalizeText(match[1]);
    if (txt && txt.length >= 2 && txt.length <= 160) headings.push(txt);
  }
  const primaryH1Match = /<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(mainCopy);
  const primaryH1 = normalizeText(primaryH1Match?.[1]);

  const paragraphs: string[] = [];
  const pRegex = /<p\b[^>]*>([\s\S]*?)<\/p>/gi;
  while ((match = pRegex.exec(mainCopy)) !== null && paragraphs.length < 12) {
    const txt = normalizeText(match[1]);
    if (txt && txt.length >= 20) paragraphs.push(txt);
  }

  const title = cleanProductTitle(ogTitle || rawTitleTag, siteName) || cleanProductTitle(primaryH1, siteName);

  const metaDescription = normalizeText(
    metas['og:description'] || metas['description'] || metas['twitter:description'] || jsonLd.descriptions[0],
  );
  const visibleSummary =
    paragraphs.slice(0, 3).join(' ').trim() ||
    headings.slice(0, 3).join('. ').trim() ||
    null;

  const chosenDescriptionSource =
    metaDescription && metaDescription.length >= 30
      ? metaDescription
      : visibleSummary && (!metaDescription || visibleSummary.length > metaDescription.length)
        ? visibleSummary
        : metaDescription;
  const description = clamp(chosenDescriptionSource, 2000);

  const twitterTagline = normalizeText(metas['twitter:description']);
  const tagline = clamp(
    deriveTagline(rawTitleTag || ogTitle, primaryH1, title, twitterTagline || metaDescription || paragraphs[0] || null),
    120,
  );

  // Icons: prefer apple-touch-icon / PNG SVG over generic small ICO for crisp logo display, plus /favicon.ico fallback
  const chosenFavicon =
    icons.find(i => i.rel === 'icon' || i.rel.split(/\s+/).includes('icon')) ??
    icons.find(i => i.rel.includes('apple-touch-icon')) ??
    icons[0];
  const chosenLogoCandidate =
    jsonLd.logos[0] ||
    icons.find(i => i.rel.includes('apple-touch-icon'))?.href ||
    icons.find(i => /\.png|\.svg/i.test(i.href))?.href ||
    chosenFavicon?.href ||
    null;

  const favicon = resolvePublicAssetUrl(chosenFavicon?.href ?? null, finalUrl);
  const logo = resolvePublicAssetUrl(chosenLogoCandidate, finalUrl) || favicon;

  const ogImage = resolvePublicAssetUrl(
    metas['og:image:secure_url'] || metas['og:image'] || metas['twitter:image'] || jsonLd.images[0] || null,
    finalUrl,
  );

  // Collect anchors, social links & discoverable secondary public pages (same origin only)
  const anchorHrefs: string[] = [];
  const relatedPages = new Map<RelatedPageKind, string>();
  let finalOrigin = '';
  try {
    finalOrigin = new URL(finalUrl).origin;
  } catch {
    finalOrigin = '';
  }
  const anchorRegex = /<a\b[^>]*>/gi;
  while ((match = anchorRegex.exec(cleanHtml)) !== null && anchorHrefs.length < 150) {
    const attrs = parseAttributes(match[0]);
    if (!attrs.href) continue;
    const resolved = resolvePublicAssetUrl(attrs.href, finalUrl);
    if (!resolved) continue;
    anchorHrefs.push(resolved);
    if (finalOrigin && relatedPages.size < 4) {
      const linkedPage = new URL(resolved);
      const kind = relatedPageKind(linkedPage);
      if (kind && linkedPage.origin === finalOrigin && !relatedPages.has(kind)) {
        linkedPage.hash = '';
        linkedPage.search = '';
        if (linkedPage.pathname !== new URL(finalUrl).pathname) relatedPages.set(kind, linkedPage.href);
      }
    }
  }

  // Ordered cover candidates. Prefer publisher-supplied metadata before page images.
  const screenshotSet = new Set<string>();
  const addScreenshot = (raw: string | null | undefined): void => {
    const resolved = resolvePublicAssetUrl(raw, finalUrl);
    if (resolved && resolved !== favicon && resolved !== logo) {
      screenshotSet.add(resolved);
    }
  };
  if (ogImage) addScreenshot(ogImage);
  addScreenshot(metas['og:image']);
  addScreenshot(metas['twitter:image']);
  for (const candidate of [...jsonLd.images, ...jsonLd.screenshots]) addScreenshot(candidate);
  const imgRegex = /<img\b[^>]*>/gi;
  const coverMarkup = mainCopy.replace(/<header\b[^>]*>[\s\S]*?<\/header>/gi, ' ');
  while ((match = imgRegex.exec(coverMarkup)) !== null && screenshotSet.size < 6) {
    const attrs = parseAttributes(match[0]);
    const candidate = attrs.src || attrs['data-src'];
    const resolved = resolvePublicAssetUrl(candidate, finalUrl);
    if (resolved && isLikelyContentScreenshot(resolved, attrs)) {
      addScreenshot(resolved);
    }
  }
  const screenshots = Array.from(screenshotSet).slice(0, 6);

  const visibleCorpus = normalizeText(cleanHtml.replace(/<[^>]*>/g, ' '))?.slice(0, 12000) ?? '';
  const headlineCorpus = [title, rawTitleTag, tagline, metaDescription, primaryH1].filter(Boolean).join(' ');
  const combinedText = [headlineCorpus, paragraphs.join(' '), visibleCorpus].filter(Boolean).join(' ');

  const technologies = detectTechnologies(html, responseHeaders);
  const socialLinks = extractSocialLinks(anchorHrefs, jsonLd.sameAs, metas['twitter:site'] || metas['twitter:creator']);
  const platforms = detectPlatforms(combinedText, anchorHrefs, jsonLd.osValues);
  const productBody = normalizeText(mainCopy.replace(/<[^>]*>/g, ' '))?.slice(0, 8000) ?? '';
  const detectedCategories = inferCategories(productBody, jsonLd.categories, headlineCorpus);
  const hasPublicSourceRepo = Boolean(socialLinks.github);
  const productCopy = [headlineCorpus, productBody].join(' ');
  const pricing = inferPricing(productCopy, jsonLd.offers, hasPublicSourceRepo);
  const { audience, alternatives } = extractAudienceAndAlternatives(
    [metaDescription, primaryH1, ...paragraphs].filter(Boolean).join('\n'),
    jsonLd.audiences,
  );
  const suggestedSlug = title ? slugifyProductName(title, finalUrl) : slugifyProductName('', finalUrl);

  const hasSpaMount = /id=["'](?:root|app|__next|__nuxt)["']/i.test(html);
  const spaShellDetected = hasSpaMount && visibleCorpus.length < 80 && !description;

  const warnings: string[] = [];
  if (spaShellDetected) {
    warnings.push('This site renders most content with client-side JavaScript; only available page metadata could be read.');
  }

  const provenance: Record<string, ProvenanceKind> = {};
  if (title) provenance.name = 'imported';
  if (tagline) provenance.tagline = 'imported';
  if (description) provenance.description = 'imported';
  if (logo || favicon) provenance.logo = 'imported';
  if (ogImage || screenshots.length > 0) provenance.screenshots = 'imported';
  if (Object.keys(socialLinks).length > 0) provenance.socialLinks = 'imported';
  if (technologies.length > 0) provenance.technologies = 'suggested';
  if (detectedCategories.length > 0) provenance.categories = 'suggested';
  if (pricing) provenance.pricing = 'suggested';
  if (platforms.length > 0) provenance.platforms = 'suggested';
  if (audience) provenance.audience = 'imported';
  if (alternatives) provenance.alternatives = 'imported';

  const extractionStatus: ExtractionStatus = spaShellDetected
    ? 'spa_shell'
    : title && (tagline || description || logo || ogImage)
      ? 'ok'
      : 'partial';

  return {
    title,
    tagline,
    description,
    favicon,
    ogImage,
    logo,
    screenshots,
    technologies,
    socialLinks,
    categories: detectedCategories,
    pricing,
    platforms,
    audience,
    alternatives,
    suggestedSlug,
    manifestUrl,
    secondaryUrls: [...relatedPages.values()],
    visibleCorpus,
    productCopy,
    jsonLdOffers: jsonLd.offers,
    jsonLdCategories: jsonLd.categories,
    jsonLdAudiences: jsonLd.audiences,
    jsonLdOsValues: jsonLd.osValues,
    anchorHrefs,
    extractionStatus,
    spaShellDetected,
    warnings,
    provenance,
  };
}
