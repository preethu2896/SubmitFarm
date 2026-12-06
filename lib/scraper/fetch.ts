import http from 'node:http';
import https from 'node:https';
import type { LookupAddress } from 'node:dns';
import type { LookupFunction } from 'node:net';
import { extractMetadataFromHtml, type ScrapedMetadata } from './extract';
import { assertSafePublicUrl, UnsafeUrlError, type LookupAllFn } from './ssrf';

export const SCRAPE_BUDGET_MS = 5000;
export const SCRAPE_MAX_REDIRECTS = 4;
export const SCRAPE_MAX_BYTES = 512 * 1024;

export class ScrapeTimeoutError extends Error {
  constructor(message = 'Fetching that website took longer than 5 seconds.') {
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

const defaultTransport: ScrapeTransport = ({ url, address, family, timeoutMs, maxBytes }) =>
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

    const req = client.request(
      {
        protocol: url.protocol,
        hostname: url.hostname,
        port: url.port ? Number(url.port) : isHttps ? 443 : 80,
        path: `${url.pathname}${url.search}`,
        method: 'GET',
        lookup: pinnedLookup,
        servername: isHttps ? url.hostname : undefined,
        headers: {
          'user-agent': 'SubmitFarmBot/1.0 (+https://submitfarm.com)',
          accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.1',
          'accept-encoding': 'identity',
        },
        timeout: timeoutMs,
      },
      res => {
        const statusCode = res.statusCode ?? 0;
        if (statusCode >= 300 && statusCode < 400) {
          res.resume();
          if (!settled) {
            settled = true;
            resolve({ statusCode, headers: res.headers, body: '' });
          }
          return;
        }

        const rawType = res.headers['content-type'];
        const contentType = Array.isArray(rawType) ? rawType.join(';') : rawType ?? '';
        if (
          contentType &&
          !contentType.toLowerCase().includes('text/html') &&
          !contentType.toLowerCase().includes('application/xhtml+xml')
        ) {
          res.destroy();
          finishError(new ScrapeContentError('URL did not return an HTML page.'));
          return;
        }

        const chunks: Buffer[] = [];
        let total = 0;

        res.on('data', (chunk: Buffer) => {
          if (settled) return;
          const remaining = maxBytes - total;
          if (remaining > 0) {
            const slice = chunk.length > remaining ? chunk.subarray(0, remaining) : chunk;
            chunks.push(slice);
            total += slice.length;
          }
          const combined = Buffer.concat(chunks, total).toString('utf8');
          if (total >= maxBytes || /<\/head>/i.test(combined)) {
            settled = true;
            res.destroy();
            resolve({ statusCode, headers: res.headers, body: combined });
          }
        });

        res.on('end', () => {
          if (settled) return;
          settled = true;
          resolve({
            statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks, total).toString('utf8'),
          });
        });

        res.on('error', err => {
          if (!settled) finishError(new ScrapeContentError(err.message));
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

  let currentUrl = rawUrl;

  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    const remaining = deadline - now();
    if (remaining <= 0) throw new ScrapeTimeoutError();

    const target = await assertSafePublicUrl(currentUrl, options.lookup);
    const remainingAfterDns = deadline - now();
    if (remainingAfterDns <= 0) throw new ScrapeTimeoutError();

    const res = await transport({
      url: target.url,
      address: target.address,
      family: target.family,
      timeoutMs: remainingAfterDns,
      maxBytes,
    });

    if ([301, 302, 303, 307, 308].includes(res.statusCode)) {
      const rawLocation = res.headers.location;
      const location = Array.isArray(rawLocation) ? rawLocation[0] : rawLocation;
      if (!location) {
        throw new ScrapeContentError('Website returned an empty redirect.');
      }
      if (hop === maxRedirects) {
        throw new ScrapeContentError('Website redirected too many times.');
      }
      try {
        currentUrl = new URL(location, target.url).toString();
      } catch {
        throw new UnsafeUrlError('Website returned an invalid redirect URL.');
      }
      continue;
    }

    if (res.statusCode < 200 || res.statusCode >= 400) {
      throw new ScrapeContentError(`Website returned status ${res.statusCode}.`);
    }

    const metadata = extractMetadataFromHtml(res.body, target.url.toString());
    return { ...metadata, finalUrl: target.url.toString() };
  }

  throw new ScrapeContentError('Website redirected too many times.');
}
