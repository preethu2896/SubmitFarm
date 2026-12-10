import { z } from 'zod';
import { isSameOriginMutation } from '@/lib/auth/navigation';
import { BodyTooLarge, boundedBody } from '@/lib/auth/request-body';
import { isValidBadgeSlug } from '@/lib/badges';
import { checkWebsiteLaunchBadge } from '@/lib/scraper/launch-badge';
import { allowScrapeClient } from '@/lib/scraper/rate-limit';

export const runtime = 'nodejs';
export const maxDuration = 15;

const inputSchema = z.object({
  website: z.string().trim().min(1).max(2048),
  slug: z.string().trim().toLowerCase().refine(isValidBadgeSlug),
}).strict();
const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };
const reply = (data: unknown, status = 200) => Response.json(data, { status, headers });

// Browser drafts can check publicly visible markup. Only the account route records results.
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
      : reply({ error: 'INVALID_DRAFT' }, 400);
  }

  try {
    return reply({ found: await checkWebsiteLaunchBadge(input.website, input.slug) });
  } catch {
    return reply({ error: 'WEBSITE_UNAVAILABLE' }, 422);
  }
}
