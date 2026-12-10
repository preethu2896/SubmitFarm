import { z } from 'zod';
import { isSameOriginMutation } from '@/lib/auth/navigation';
import { BodyTooLarge, boundedBody } from '@/lib/auth/request-body';
import { scrapePublicMetadata, ScrapeContentError, ScrapeTimeoutError } from '@/lib/scraper/fetch';
import { WEBSITE_IMPORT_STREAM, type ImportStage } from '@/lib/scraper/progress';
import { allowScrapeClient } from '@/lib/scraper/rate-limit';
import { UnsafeUrlError } from '@/lib/scraper/ssrf';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 25;

const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const reply = (data: unknown, status = 200): Response => Response.json(data, { status, headers });
const inputSchema = z.object({ url: z.string().trim().min(1).max(2048) }).strict();

export async function POST(request: Request): Promise<Response> {
  if (!isSameOriginMutation(request)) return reply({ error: 'ORIGIN_REJECTED' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply({ error: 'JSON_REQUIRED' }, 415);
  if (!allowScrapeClient(request)) return reply({ error: 'RATE_LIMITED' }, 429);

  let input: z.infer<typeof inputSchema>;
  try {
    input = inputSchema.parse(JSON.parse(await boundedBody(request, 4096)));
  } catch (error) {
    return error instanceof BodyTooLarge
      ? reply({ error: 'REQUEST_TOO_LARGE' }, 413)
      : reply({ error: 'INVALID_URL' }, 400);
  }

  if (!request.headers.get('accept')?.includes(WEBSITE_IMPORT_STREAM)) {
    const result = await runImport(input.url);
    return reply(result.data, result.status);
  }

  const encoder = new TextEncoder();
  let active = true;
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const emit = (event: unknown) => {
        if (active) controller.enqueue(encoder.encode(JSON.stringify(event) + '\n'));
      };
      const result = await runImport(input.url, stage => emit({ type: 'stage', stage }));
      if (active) {
        emit({ type: 'result', ...result });
        controller.close();
      }
    },
    cancel() { active = false; },
  });
  return new Response(stream, { headers: { ...headers, 'Content-Type': WEBSITE_IMPORT_STREAM } });
}

const importResult = <T,>(data: T, status = 200) => ({ data, status });

async function runImport(url: string, onStage?: (stage: ImportStage) => void) {
  try {
    const result = await scrapePublicMetadata(url, { onStage });
    return importResult({
      title: result.title,
      tagline: result.tagline,
      description: result.description,
      favicon: result.favicon,
      ogImage: result.ogImage,
      finalUrl: result.finalUrl,
      logo: result.logo ?? null,
      screenshots: Array.isArray(result.screenshots) ? result.screenshots.slice(0, 1) : [],
      technologies: result.technologies ?? [],
      socialLinks: result.socialLinks ?? {},
      categories: result.categories ?? [],
      pricing: result.pricing ?? null,
      platforms: result.platforms ?? [],
      audience: result.audience ?? null,
      alternatives: result.alternatives ?? null,
      suggestedSlug: result.suggestedSlug ?? null,
      extractionStatus: result.extractionStatus ?? 'ok',
      spaShellDetected: Boolean(result.spaShellDetected),
      warnings: result.warnings ?? [],
      provenance: result.provenance ?? {},
    });
  } catch (error) {
    if (error instanceof UnsafeUrlError) return importResult({ error: 'UNSAFE_URL', message: error.message }, 400);
    if (error instanceof ScrapeTimeoutError) return importResult({ error: 'SCRAPE_TIMEOUT', message: error.message }, 504);
    if (error instanceof ScrapeContentError) return importResult({ error: 'SCRAPE_UNAVAILABLE', message: error.message }, 422);
    return importResult({ error: 'SCRAPE_UNAVAILABLE', message: 'Metadata could not be loaded; enter details manually.' }, 422);
  }
}
