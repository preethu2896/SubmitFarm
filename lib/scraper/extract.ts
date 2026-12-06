import { isPublicWebUrl } from '@/lib/drafts';

export interface ScrapedMetadata {
  title: string | null;
  tagline: string | null;
  description: string | null;
  favicon: string | null;
  ogImage: string | null;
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

function resolvePublicAssetUrl(candidate: string | null, baseUrl: string): string | null {
  if (!candidate) return null;
  const trimmed = decodeHtmlEntities(candidate).trim();
  if (!trimmed || trimmed.length > 2048) return null;
  try {
    const resolved = new URL(trimmed, baseUrl).toString();
    return resolved.length <= 2048 && isPublicWebUrl(resolved) ? resolved : null;
  } catch {
    return null;
  }
}

function cleanProductTitle(rawTitle: string | null): string | null {
  if (!rawTitle) return null;
  const separators = [' — ', ' – ', ' | ', ' - ', ': '];
  for (const sep of separators) {
    const idx = rawTitle.indexOf(sep);
    if (idx >= 2 && idx <= 60) {
      return rawTitle.slice(0, idx).trim();
    }
  }
  return clamp(rawTitle, 60);
}

function deriveTagline(rawTitle: string | null, rawDesc: string | null): string | null {
  if (rawTitle) {
    for (const sep of [' — ', ' – ', ' | ', ' - ', ': ']) {
      const idx = rawTitle.indexOf(sep);
      if (idx >= 2 && idx <= 60) {
        const tail = rawTitle.slice(idx + sep.length).trim();
        if (tail.length >= 5 && tail.length <= 120) return tail;
      }
    }
  }
  if (!rawDesc) return null;
  const sentence = rawDesc.split(/(?<=[.!?])\s+/)[0]?.trim() || rawDesc;
  return clamp(sentence, 120);
}

export function extractMetadataFromHtml(html: string, finalUrl: string): ScrapedMetadata {
  const metas: Record<string, string> = {};
  const icons: Array<{ rel: string; href: string }> = [];

  const metaRegex = /<meta\b[^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = metaRegex.exec(html)) !== null) {
    const attrs = parseAttributes(match[0]);
    const key = (attrs.property || attrs.name || '').toLowerCase().trim();
    const content = attrs.content;
    if (key && content && !(key in metas)) {
      metas[key] = content;
    }
  }

  const linkRegex = /<link\b[^>]*>/gi;
  while ((match = linkRegex.exec(html)) !== null) {
    const attrs = parseAttributes(match[0]);
    const rel = (attrs.rel || '').toLowerCase();
    if (attrs.href && (rel.includes('icon') || rel === 'apple-touch-icon')) {
      icons.push({ rel, href: attrs.href });
    }
  }

  const titleMatch = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const rawTitleTag = normalizeText(titleMatch?.[1]);
  const ogTitle = normalizeText(metas['og:title'] || metas['twitter:title']);
  const title = cleanProductTitle(ogTitle || rawTitleTag);

  const rawDescription = normalizeText(
    metas['og:description'] || metas['description'] || metas['twitter:description'],
  );
  const twitterTagline = normalizeText(metas['twitter:description']);
  const tagline = clamp(deriveTagline(rawTitleTag || ogTitle, twitterTagline || rawDescription), 120);
  const description = clamp(rawDescription, 2000);

  const chosenIcon =
    icons.find(i => i.rel === 'icon' || i.rel.split(/\s+/).includes('icon')) ??
    icons.find(i => i.rel.includes('apple-touch-icon')) ??
    icons[0];
  const favicon = resolvePublicAssetUrl(chosenIcon?.href ?? null, finalUrl);
  const ogImage = resolvePublicAssetUrl(
    metas['og:image:secure_url'] || metas['og:image'] || metas['twitter:image'] || null,
    finalUrl,
  );

  return { title, tagline, description, favicon, ogImage };
}
