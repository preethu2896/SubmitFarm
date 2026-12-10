import { z } from 'zod';
import { readAccount, verifiedSession } from '@/lib/auth/account';
import { isSameOriginMutation } from '@/lib/auth/navigation';
import { boundedBody } from '@/lib/auth/request-body';
import { isValidBadgeSlug } from '@/lib/badges';
import { checkWebsiteLaunchBadge } from '@/lib/scraper/launch-badge';
import { allowScrapeClient } from '@/lib/scraper/rate-limit';
import { createServiceDatabase, createUserDatabase } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 15;

const inputSchema = z.object({ id: z.uuid(), revision: z.number().int().positive() }).strict();
const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' };
const reply = (data: unknown, status = 200) => Response.json(data, { status, headers });

async function context() {
  const session = await verifiedSession();
  if (!session) return null;
  const account = await readAccount(session);
  return account.state === 'ready'
    ? { makerId: account.profile.id, db: createUserDatabase(session.getToken) }
    : null;
}

export async function GET(request: Request): Promise<Response> {
  const query = new URL(request.url).searchParams;
  const input = inputSchema.safeParse({ id: query.get('id'), revision: Number(query.get('revision')) });
  if (!input.success) return reply({ error: 'INVALID_DRAFT' }, 400);
  try {
    const owner = await context();
    if (!owner) return reply({ error: 'SIGN_IN_REQUIRED' }, 401);
    const result = await owner.db.from('draft_badge_checks').select('badge_found')
      .eq('draft_id', input.data.id).eq('revision', input.data.revision).maybeSingle();
    if (result.error) return reply({ error: 'BADGE_CHECK_UNAVAILABLE' }, 503);
    return reply({ found: result.data?.badge_found ?? null });
  } catch {
    return reply({ error: 'BADGE_CHECK_UNAVAILABLE' }, 503);
  }
}

export async function POST(request: Request): Promise<Response> {
  if (!isSameOriginMutation(request)) return reply({ error: 'ORIGIN_REJECTED' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply({ error: 'JSON_REQUIRED' }, 415);
  if (!allowScrapeClient(request)) return reply({ error: 'RATE_LIMITED' }, 429);

  let input: z.infer<typeof inputSchema>;
  try {
    input = inputSchema.parse(JSON.parse(await boundedBody(request, 1024)));
  } catch {
    return reply({ error: 'INVALID_DRAFT' }, 400);
  }

  try {
    const owner = await context();
    if (!owner) return reply({ error: 'SIGN_IN_REQUIRED' }, 401);
    const { data: draft, error } = await owner.db.from('account_drafts').select('data')
      .eq('id', input.id).eq('maker_id', owner.makerId).eq('revision', input.revision).maybeSingle();
    if (error) return reply({ error: 'BADGE_CHECK_UNAVAILABLE' }, 503);
    if (!draft?.data.slug || !isValidBadgeSlug(draft.data.slug)) return reply({ error: 'SAVE_DRAFT_FIRST' }, 409);

    const checkedAt = new Date().toISOString();
    const service = createServiceDatabase();
    // Detect a missing migration before making a request to the product website.
    const storage = await service.from('draft_badge_checks').select('draft_id')
      .eq('draft_id', input.id).maybeSingle();
    if (storage.error) return reply({ error: 'BADGE_CHECK_UNAVAILABLE' }, 503);

    let found: boolean;
    try {
      found = await checkWebsiteLaunchBadge(draft.data.website, draft.data.slug);
    } catch {
      return reply({ error: 'WEBSITE_UNAVAILABLE' }, 422);
    }
    const recorded = await service.rpc('record_draft_badge_check', {
      p_draft_id: input.id,
      p_maker_id: owner.makerId,
      p_revision: input.revision,
      p_badge_found: found,
      p_checked_at: checkedAt,
    });
    if (recorded.error) return reply({ error: 'BADGE_CHECK_UNAVAILABLE' }, 503);
    if (!recorded.data) return reply({ error: 'SAVE_DRAFT_FIRST' }, 409);
    return reply({ found });
  } catch {
    return reply({ error: 'BADGE_CHECK_UNAVAILABLE' }, 503);
  }
}
