import http from 'node:http';
import https from 'node:https';
import type { LookupAddress } from 'node:dns';
import type { LookupFunction } from 'node:net';
import zlib from 'node:zlib';
import type { Readable } from 'node:stream';
import {
  detectBotBlock,
  extractMetadataFromHtml,
  relatedPageKind,
  resolvePublicAssetUrl,
  type ScrapedMetadata,
} from './extract';
import {
  detectPlatforms,
  inferPricing,
} from './infer';
import { slugifyProductName } from '@/lib/products/canonical-url';
import type { ImportStage } from './progress';
import { assertSafePublicUrl, UnsafeUrlError, type LookupAllFn } from './ssrf';

export const SCRAPE_BUDGET_MS = 18_500;
export const SCRAPE_ATTEMPT_MS = 4200;
export const SCRAPE_MAX_REDIRECTS = 5;
export const SCRAPE_MAX_BYTES = 1536 * 1024; // 1.5 MB HTML budget

const SECONDARY_HTML_MAX_BYTES = 256 * 1024;
const MANIFEST_MAX_BYTES = 128 * 1024;
const USER_AGENT = 'Mozilla/5.0 (compatible; SubmitFarmPreview/1.0; +https://submitfarm.com)';

export class ScrapeTimeoutError extends Error {
  constructor(message = 'Fetching that website timed out. Retry or prepare manually.') {
    super(message);
    this.name = 'ScrapeTimeoutError';
  }
}

export class ScrapeContentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ScrapeContentError';
  }
}

export interface ScrapeResponse {
  statusCode: number;
  headers: Record<string, string | string[] | undefined>;
  body: string;
}

export type ScrapeTransport = (options: {
  url: URL;
  address: string;
  family: 4 | 6;
  timeoutMs: number;
  maxBytes: number;
  method?: 'GET' | 'HEAD';
  accept?: string;
  extraHeaders?: Record<string, string>;
  readBody?: boolean;
}) => Promise<ScrapeResponse>;

/** Returns a DNS lookup callback pinned to the already-validated public IP (supporting Node 20+ `all: true` Happy Eyeballs calls). */
export function createPinnedLookup(address: string, family: 4 | 6): LookupFunction {
  return (_hostname, opts, cb) => {
    if (typeof opts === 'object' && opts !== null && opts.all) {
      const list: LookupAddress[] = [{ address, family }];
      (cb as unknown as (err: NodeJS.ErrnoException | null, addresses: LookupAddress[]) => void)(null, list);
      return;
    }
    cb(null, address, family);
  };
}

function headerText(headers: Record<string, string | string[] | undefined>, name: string): string {
  const raw = headers[name] ?? headers[name.toLowerCase()];
  return Array.isArray(raw) ? raw.join('; ') : raw ?? '';
}

const defaultTransport: ScrapeTransport = ({
  url,
  address,
  family,
  timeoutMs,
  maxBytes,
  method = 'GET',
  accept = 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  extraHeaders = {},
  readBody = true,
}) =>
  new Promise((resolve, reject) => {
    const isHttps = url.protocol === 'https:';
    const client = isHttps ? https : http;
    let settled = false;

    const pinnedLookup = createPinnedLookup(address, family);

    const finishError = (err: Error): void => {
      if (settled) return;
      settled = true;
      reject(err);
    };

    const finishSuccess = (response: ScrapeResponse): void => {
      if (settled) return;
      settled = true;
      resolve(response);
    };

    const req = client.request(
      {
        protocol: url.protocol,
        hostname: url.hostname,
        port: url.port ? Number(url.port) : isHttps ? 443 : 80,
        path: `${url.pathname}${url.search}`,
        method,
        lookup: pinnedLookup,
        servername: isHttps ? url.hostname : undefined,
        headers: {
          'user-agent': USER_AGENT,
          accept,
          'accept-language': 'en-US,en;q=0.9',
          'accept-encoding': 'gzip, deflate, br',
          ...extraHeaders,
        },
        timeout: timeoutMs,
      },
      res => {
        const statusCode = res.statusCode ?? 0;
        if (!readBody || method === 'HEAD' || (statusCode >= 300 && statusCode < 400)) {
          res.resume();
          finishSuccess({ statusCode, headers: res.headers, body: '' });
          return;
        }

        const encoding = headerText(res.headers, 'content-encoding').toLowerCase();
        let stream: Readable = res;
        if (encoding.includes('gzip')) {
          stream = res.pipe(zlib.createGunzip());
        } else if (encoding.includes('br')) {
          stream = res.pipe(zlib.createBrotliDecompress());
        } else if (encoding.includes('deflate')) {
          stream = res.pipe(zlib.createInflate());
        }

        const chunks: Buffer[] = [];
        let total = 0;

        stream.on('data', (chunk: Buffer) => {
          if (settled) return;
          const remaining = maxBytes - total;
          if (remaining > 0) {
            const slice = chunk.length > remaining ? chunk.subarray(0, remaining) : chunk;
            chunks.push(slice);
            total += slice.length;
          }
          if (total >= maxBytes) {
            res.destroy();
            finishSuccess({
              statusCode,
              headers: res.headers,
              body: Buffer.concat(chunks, total).toString('utf8'),
            });
          }
        });

        stream.on('end', () => {
          finishSuccess({
            statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks, total).toString('utf8'),
          });
        });

        stream.on('error', () => {
          // Return whatever clean bytes arrived before stream error if meaningful
          if (total > 0) {
            finishSuccess({
              statusCode,
              headers: res.headers,
              body: Buffer.concat(chunks, total).toString('utf8'),
            });
          } else {
            finishError(new ScrapeContentError('Could not read response from that website.'));
          }
        });
      },
    );

    const timer = setTimeout(() => {
      req.destroy(new ScrapeTimeoutError());
    }, Math.max(1, timeoutMs));

    req.on('timeout', () => {
      req.destroy(new ScrapeTimeoutError());
    });

    req.on('error', err => {
      clearTimeout(timer);
      if (err instanceof ScrapeTimeoutError) {
        finishError(err);
      } else {
        finishError(new ScrapeContentError('Could not reach that website.'));
      }
    });

    req.on('close', () => {
      clearTimeout(timer);
    });

    req.end();
  });

export interface ScrapeOptions {
  budgetMs?: number;
  maxRedirects?: number;
  maxBytes?: number;
  lookup?: LookupAllFn;
  transport?: ScrapeTransport;
  now?: () => number;
  enableSecondaryFetch?: boolean;
  onStage?: (stage: ImportStage) => void;
}

interface FetchResult {
  finalUrl: string;
  statusCode: number;
  headers: Record<string, string | string[] | undefined>;
  body: string;
}

function normalizeDisplayUrl(url: URL): string {
  if (url.pathname === '/' && !url.search && !url.hash) {
    return url.origin;
  }
  return url.toString();
}

async function fetchWithRedirects(
  rawUrl: string,
  options: {
    deadline: number;
    maxRedirects: number;
    maxBytes: number;
    lookup?: LookupAllFn;
    transport: ScrapeTransport;
    now: () => number;
    method?: 'GET' | 'HEAD';
    accept?: string;
    extraHeaders?: Record<string, string>;
    readBody?: boolean;
    requireHtml?: boolean;
  },
): Promise<FetchResult> {
  let currentUrl = rawUrl;

  for (let hop = 0; hop <= options.maxRedirects; hop += 1) {
    const remaining = options.deadline - options.now();
    if (remaining <= 0) throw new ScrapeTimeoutError();

    let dnsTimer: ReturnType<typeof setTimeout> | undefined;
    const target = await Promise.race([
      assertSafePublicUrl(currentUrl, options.lookup),
      new Promise<never>((_, reject) => {
        dnsTimer = setTimeout(() => reject(new ScrapeTimeoutError()), Math.min(remaining, SCRAPE_ATTEMPT_MS));
      }),
    ]).finally(() => clearTimeout(dnsTimer));
    const remainingAfterDns = options.deadline - options.now();
    if (remainingAfterDns <= 0) throw new ScrapeTimeoutError();

    const res = await options.transport({
      url: target.url,
      address: target.address,
      family: target.family,
      timeoutMs: Math.min(remainingAfterDns, SCRAPE_ATTEMPT_MS),
      maxBytes: options.maxBytes,
      method: options.method,
      accept: options.accept,
      extraHeaders: options.extraHeaders,
      readBody: options.readBody,
    });

    if ([301, 302, 303, 307, 308].includes(res.statusCode)) {
      const rawLocation = res.headers.location;
      const location = Array.isArray(rawLocation) ? rawLocation[0] : rawLocation;
      if (!location) {
        throw new ScrapeContentError('Website returned an empty redirect.');
      }
      if (hop === options.maxRedirects) {
        throw new ScrapeContentError('Website redirected too many times.');
      }
      try {
        currentUrl = new URL(location, target.url).toString();
      } catch {
        throw new UnsafeUrlError('Website returned an invalid redirect URL.');
      }
      continue;
    }

    if (options.requireHtml && options.readBody !== false) {
      const contentType = headerText(res.headers, 'content-type').toLowerCase();
      if (
        contentType &&
        !contentType.includes('text/html') &&
        !contentType.includes('application/xhtml+xml')
      ) {
        throw new ScrapeContentError('URL did not return an HTML page.');
      }
    }

    return {
      finalUrl: normalizeDisplayUrl(target.url),
      statusCode: res.statusCode,
      headers: res.headers,
      body: res.body,
    };
  }

  throw new ScrapeContentError('Website redirected too many times.');
}

/** Fetch one public HTML page with the same pinned transport and redirect checks as metadata import. */
export async function fetchPublicHtml(url: string): Promise<{ body: string; finalUrl: string }> {
  const result = await fetchWithRedirects(url, {
    deadline: Date.now() + 5000,
    maxRedirects: SCRAPE_MAX_REDIRECTS,
    maxBytes: SCRAPE_MAX_BYTES,
    transport: defaultTransport,
    now: Date.now,
    requireHtml: true,
  });
  if (result.statusCode < 200 || result.statusCode >= 300) {
    throw new ScrapeContentError('Website did not return a successful HTML response.');
  }
  return result;
}

function buildFallbackUrlVariants(rawUrl: string): string[] {
  const out: string[] = [];
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'http:') {
      const httpsUrl = new URL(parsed.toString());
      httpsUrl.protocol = 'https:';
      out.push(httpsUrl.toString());
    }
    const base = new URL(out[0] ?? parsed.toString());
    if (!base.hostname.startsWith('www.') && base.hostname.split('.').length === 2) {
      const wwwUrl = new URL(base.toString());
      wwwUrl.hostname = `www.${base.hostname}`;
      out.push(wwwUrl.toString());
    } else if (base.hostname.startsWith('www.')) {
      const apexUrl = new URL(base.toString());
      apexUrl.hostname = base.hostname.slice(4);
      out.push(apexUrl.toString());
    }
  } catch {
    return [];
  }
  return Array.from(new Set(out)).filter(u => u !== rawUrl);
}

async function verifyPublicImage(
  imageUrl: string,
  options: {
    deadline: number;
    lookup?: LookupAllFn;
    transport: ScrapeTransport;
    now: () => number;
  },
): Promise<string | null> {
  try {
    const headDeadline = Math.min(options.deadline, options.now() + 1800);
    let res = await fetchWithRedirects(imageUrl, {
      deadline: headDeadline,
      maxRedirects: 3,
      maxBytes: 1024,
      lookup: options.lookup,
      transport: options.transport,
      now: options.now,
      method: 'HEAD',
      accept: 'image/*,*/*;q=0.5',
      readBody: false,
    });
    if (res.statusCode === 405 || res.statusCode === 501) {
      res = await fetchWithRedirects(imageUrl, {
        deadline: Math.min(options.deadline, options.now() + 1800),
        maxRedirects: 3,
        maxBytes: 4096,
        lookup: options.lookup,
        transport: options.transport,
        now: options.now,
        method: 'GET',
        accept: 'image/*,*/*;q=0.5',
        extraHeaders: { range: 'bytes=0-1023' },
        readBody: false,
      });
    }
    if (res.statusCode < 200 || res.statusCode >= 300) return null;
    const ct = headerText(res.headers, 'content-type').toLowerCase();
    if (ct && !ct.includes('image/') && !ct.includes('icon') && !ct.includes('octet-stream')) {
      return null;
    }
    return res.finalUrl;
  } catch {
    return null;
  }
}

interface ManifestData {
  name?: string;
  description?: string;
  iconUrl?: string | null;
}

async function fetchManifestData(
  manifestCandidates: string[],
  baseUrl: string,
  options: { deadline: number; lookup?: LookupAllFn; transport: ScrapeTransport; now: () => number },
): Promise<ManifestData> {
  for (const url of manifestCandidates) {
    if (options.deadline - options.now() < 600) break;
    try {
      const res = await fetchWithRedirects(url, {
        deadline: Math.min(options.deadline, options.now() + 2000),
        maxRedirects: 3,
        maxBytes: MANIFEST_MAX_BYTES,
        lookup: options.lookup,
        transport: options.transport,
        now: options.now,
        accept: 'application/manifest+json,application/json;q=0.9,*/*;q=0.5',
      });
      if (res.statusCode < 200 || res.statusCode >= 300 || !res.body) continue;
      const parsed = JSON.parse(res.body) as Record<string, unknown>;
      if (!parsed || typeof parsed !== 'object') continue;
      const name =
        typeof parsed.name === 'string' && parsed.name.trim().length >= 2
          ? parsed.name.trim().slice(0, 60)
          : typeof parsed.short_name === 'string' && parsed.short_name.trim().length >= 2
            ? parsed.short_name.trim().slice(0, 60)
            : undefined;
      const description =
        typeof parsed.description === 'string' && parsed.description.trim().length >= 10
          ? parsed.description.trim().slice(0, 2000)
          : undefined;
      let iconUrl: string | null = null;
      if (Array.isArray(parsed.icons)) {
        const sortedIcons = [...parsed.icons]
          .filter((i): i is { src: string; sizes?: string } => Boolean(i && typeof i === 'object' && typeof (i as Record<string, unknown>).src === 'string'))
          .sort((a, b) => {
            const sizeA = Number.parseInt(String(a.sizes ?? '0').split('x')[0] || '0', 10);
            const sizeB = Number.parseInt(String(b.sizes ?? '0').split('x')[0] || '0', 10);
            return sizeB - sizeA;
          });
        for (const ic of sortedIcons) {
          const resolved = resolvePublicAssetUrl(ic.src, res.finalUrl || baseUrl);
          if (resolved) {
            iconUrl = resolved;
            break;
          }
        }
      }
      return { name, description, iconUrl };
    } catch {
      // Ignore failed or invalid manifest cleanly.
    }
  }
  return {};
}

export async function scrapePublicMetadata(
  rawUrl: string,
  options: ScrapeOptions = {},
): Promise<ScrapedMetadata & { finalUrl: string }> {
  const budgetMs = options.budgetMs ?? SCRAPE_BUDGET_MS;
  const maxRedirects = options.maxRedirects ?? SCRAPE_MAX_REDIRECTS;
  const maxBytes = options.maxBytes ?? SCRAPE_MAX_BYTES;
  const transport = options.transport ?? defaultTransport;
  const now = options.now ?? Date.now;
  const deadline = now() + budgetMs;
  const allowSecondary = options.enableSecondaryFetch ?? options.transport === undefined;

  options.onStage?.('website');
  let primary: FetchResult | null = null;
  let lastError: Error | null = null;

  try {
    primary = await fetchWithRedirects(rawUrl, {
      deadline,
      maxRedirects,
      maxBytes,
      lookup: options.lookup,
      transport,
      now,
      requireHtml: true,
    });
  } catch (err) {
    if (err instanceof UnsafeUrlError) throw err;
    lastError = err instanceof Error ? err : new ScrapeContentError('Could not reach that website.');
  }

  // Try normalized scheme / www fallback variants on transient failures or 4xx blocks when using real transport
  if (
    allowSecondary &&
    (!primary || primary.statusCode < 200 || primary.statusCode >= 400) &&
    !(lastError instanceof ScrapeTimeoutError && deadline - now() < 1000)
  ) {
    const variants = buildFallbackUrlVariants(rawUrl);
    for (const variant of variants) {
      if (deadline - now() < 1200) break;
      try {
        const candidateRes = await fetchWithRedirects(variant, {
          deadline,
          maxRedirects,
          maxBytes,
          lookup: options.lookup,
          transport,
          now,
          requireHtml: true,
        });
        if (candidateRes.statusCode >= 200 && candidateRes.statusCode < 400) {
          primary = candidateRes;
          lastError = null;
          break;
        }
        if (!primary) primary = candidateRes;
      } catch (err) {
        if (err instanceof UnsafeUrlError) throw err;
        lastError = err instanceof Error ? err : lastError;
      }
    }
  }

  if (!primary) {
    throw lastError ?? new ScrapeContentError('Could not reach that website.');
  }

  if (detectBotBlock(primary.statusCode, primary.headers, primary.body)) {
    throw new ScrapeContentError(
      'This website uses automated-access protection. Prepare manually using your saved website URL.',
    );
  }

  if (primary.statusCode < 200 || primary.statusCode >= 400) {
    throw new ScrapeContentError(`Website returned status ${primary.statusCode}.`);
  }

  const metadata = extractMetadataFromHtml(primary.body, primary.finalUrl, primary.headers);

  const origin = new URL(primary.finalUrl).origin;
  const relatedCovers: string[] = [];
  const primaryCover = metadata.ogImage;
  if (allowSecondary && deadline - now() >= 3500) {
    options.onStage?.('details');
    // Leave time to check the cover even when a related page is slow.
    const detailsDeadline = Math.min(deadline - 2400, now() + 5800);
    const manifestCandidates = [...new Set(
      [metadata.manifestUrl, `${origin}/manifest.webmanifest`, `${origin}/manifest.json`]
        .filter((url): url is string => Boolean(url)),
    )];

    const [manifest, ...pages] = await Promise.all([
      !metadata.title || !metadata.description || !metadata.logo
        ? fetchManifestData(manifestCandidates, primary.finalUrl, {
            deadline: detailsDeadline, lookup: options.lookup, transport, now,
          })
        : Promise.resolve<ManifestData>({}),
      ...metadata.secondaryUrls.map(async url => {
        const kind = relatedPageKind(new URL(url));
        if (!kind) return null;
        try {
          const result = await fetchWithRedirects(url, {
            deadline: detailsDeadline,
            maxRedirects: 2,
            maxBytes: SECONDARY_HTML_MAX_BYTES,
            lookup: options.lookup,
            transport,
            now,
            requireHtml: true,
          });
          const final = new URL(result.finalUrl);
          if (result.statusCode < 200 || result.statusCode >= 300 || final.origin !== origin ||
              relatedPageKind(final) !== kind || detectBotBlock(result.statusCode, result.headers, result.body)) return null;
          return { kind, data: extractMetadataFromHtml(result.body, result.finalUrl, result.headers) };
        } catch {
          return null;
        }
      }),
    ]);

    if (!metadata.title && manifest.name) {
      metadata.title = manifest.name;
      metadata.suggestedSlug = slugifyProductName(manifest.name, primary.finalUrl);
      metadata.provenance.name = 'imported';
    }
    if (!metadata.description && manifest.description) {
      metadata.description = manifest.description;
      metadata.provenance.description = 'imported';
    }
    if (!metadata.logo && manifest.iconUrl) {
      metadata.logo = manifest.iconUrl;
      metadata.provenance.logo = 'imported';
    }

    const related = pages.flatMap(page => page ? [page] : []);
    const productPages = related.filter(page => page.kind === 'product' || page.kind === 'about');
    for (const { data } of productPages) {
      if (!metadata.description && data.description) {
        metadata.description = data.description;
        metadata.provenance.description = 'imported';
      }
      if (!metadata.audience && data.audience) {
        metadata.audience = data.audience;
        metadata.provenance.audience = 'imported';
      }
      if (!metadata.alternatives && data.alternatives) {
        metadata.alternatives = data.alternatives;
        metadata.provenance.alternatives = 'imported';
      }
      if (data.ogImage) relatedCovers.push(data.ogImage);
      metadata.socialLinks = { ...data.socialLinks, ...metadata.socialLinks };
    }
    if (Object.keys(metadata.socialLinks).length > 0) metadata.provenance.socialLinks = 'imported';

    const platformPages = related.filter(page => page.kind === 'download' || page.kind === 'product');
    const platformText = platformPages.map(page => page.data.productCopy).join(' ');
    const platformLinks = platformPages.flatMap(page => page.data.anchorHrefs);
    const platformOs = platformPages.flatMap(page => page.data.jsonLdOsValues);
    metadata.platforms = [...new Set([
      ...metadata.platforms,
      ...detectPlatforms(platformText, platformLinks, platformOs),
    ])];
    if (metadata.platforms.length > 0) metadata.provenance.platforms = 'suggested';

    const pricingPage = related.find(page => page.kind === 'pricing')?.data;
    if (pricingPage && metadata.pricing !== 'Open source') {
      const pricing = inferPricing(
        [pricingPage.productCopy, metadata.productCopy].join(' '),
        [...pricingPage.jsonLdOffers, ...metadata.jsonLdOffers],
        Boolean(metadata.socialLinks.github),
      );
      if (pricing) {
        metadata.pricing = pricing;
        metadata.provenance.pricing = 'suggested';
      }
    }
  }

  // Verify one usable cover, preferring the site's declared social image.
  options.onStage?.('cover');
  const coverCandidates = [...new Set([
    ...(primaryCover && metadata.screenshots.includes(primaryCover) ? [primaryCover] : []),
    ...relatedCovers,
    ...metadata.screenshots,
  ])].filter(candidate => candidate !== metadata.logo && candidate !== metadata.favicon);
  metadata.ogImage = null;
  metadata.screenshots = [];
  const imageOptions = { deadline, lookup: options.lookup, transport, now };
  if (deadline - now() > 900) {
    const faviconCandidate = metadata.favicon || `${origin}/favicon.ico`;
    const logoCandidate = metadata.logo && metadata.logo !== faviconCandidate ? metadata.logo : null;
    const findCover = async (): Promise<string | null> => {
      for (const candidate of coverCandidates.slice(0, 4)) {
        if (deadline - now() < 300) break;
        const cover = await verifyPublicImage(candidate, imageOptions);
        if (cover) return cover;
      }
      return null;
    };
    const [verifiedFavicon, verifiedLogo, cover] = await Promise.all([
      verifyPublicImage(faviconCandidate, imageOptions),
      logoCandidate ? verifyPublicImage(logoCandidate, imageOptions) : null,
      findCover(),
    ]);
    metadata.favicon = verifiedFavicon;
    metadata.logo = verifiedLogo ?? metadata.favicon;
    metadata.ogImage = cover;
    metadata.screenshots = cover ? [cover] : [];
    if (!metadata.logo) delete metadata.provenance.logo;
  }
  if (!metadata.ogImage) delete metadata.provenance.screenshots;
  else metadata.provenance.screenshots = 'imported';

  if (metadata.title && metadata.description) {
    metadata.extractionStatus = 'ok';
    if (metadata.spaShellDetected) metadata.warnings = [];
  }

  return { ...metadata, finalUrl: primary.finalUrl };
}
