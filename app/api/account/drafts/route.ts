import { z } from 'zod';
import { verifiedSession, readAccount } from '@/lib/auth/account';
import { createUserDatabase } from '@/lib/supabase/server';
import { isSameOriginMutation } from '@/lib/auth/navigation';
import { BodyTooLarge, boundedBody } from '@/lib/auth/request-body';
import { accountDraftData, normalizeAccountDraftData } from '@/lib/account-drafts';
import { findWebsiteListing } from '@/lib/products/website-listing';

export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const reply = (data: unknown, status = 200): Response => Response.json(data, { status, headers });
const inputSchema = z
  .object({
    id: z.uuid().optional(),
    revision: z.number().int().positive().optional(),
    importKey: z.uuid().optional(),
    data: accountDraftData,
  })
  .strict();

async function database() {
  const session = await verifiedSession();
  if (!session) return null;
  const account = await readAccount(session);
  if (account.state !== 'ready') return null;
  return { db: createUserDatabase(session.getToken), makerId: account.profile.id };
}

export async function GET(): Promise<Response> {
  const access = await database();
  if (!access) return reply({ error: 'SIGN_IN_REQUIRED' }, 401);
  const { db } = access;
  const result = await db
    .from('account_drafts')
    .select('id,data,revision,updated_at')
    .order('updated_at', { ascending: false })
    .limit(100);
  if (result.error) return reply({ error: 'DRAFTS_UNAVAILABLE' }, 503);
  const drafts = (result.data ?? []).map(row => {
    const parsed = accountDraftData.safeParse(row.data);
    return parsed.success ? { ...row, data: normalizeAccountDraftData(parsed.data) } : row;
  });
  return reply({ drafts });
}

export async function POST(request: Request): Promise<Response> {
  if (!isSameOriginMutation(request)) return reply({ error: 'ORIGIN_REJECTED' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return reply({ error: 'JSON_REQUIRED' }, 415);
  }
  const access = await database();
  if (!access) return reply({ error: 'SIGN_IN_REQUIRED' }, 401);
  const { db, makerId } = access;

  let input: z.infer<typeof inputSchema>;
  try {
    input = inputSchema.parse(JSON.parse(await boundedBody(request, 36000)));
  } catch (error) {
    return error instanceof BodyTooLarge
      ? reply({ error: 'REQUEST_TOO_LARGE' }, 413)
      : reply({ error: 'INVALID_DRAFT' }, 400);
  }
  if (input.id && input.importKey) return reply({ error: 'INVALID_DRAFT' }, 400);
  if (input.id && !input.revision) return reply({ error: 'REVISION_REQUIRED' }, 400);

  const normalizedData = normalizeAccountDraftData(input.data);
  try {
    const listing = await findWebsiteListing(db, normalizedData.website, makerId);
    if (listing) return reply({ error: 'DUPLICATE_URL', ...listing }, 409);
  } catch {
    return reply({ error: 'DRAFTS_UNAVAILABLE' }, 503);
  }

  if (!input.id && input.importKey) {
    const existing = await db
      .from('account_drafts')
      .select('id,data,revision,updated_at')
      .eq('import_key', input.importKey)
      .maybeSingle();
    if (existing.error) return reply({ error: 'DRAFTS_UNAVAILABLE' }, 503);
    if (existing.data) return reply({ draft: existing.data, alreadyImported: true });
  }

  const query = input.id
    ? db.from('account_drafts').update({ data: normalizedData }).eq('id', input.id).eq('revision', input.revision!)
    : db
        .from('account_drafts')
        .insert({ data: normalizedData, ...(input.importKey ? { import_key: input.importKey } : {}) });
  const result = await query.select('id,data,revision,updated_at').maybeSingle();
  if (result.error) {
    console.warn('B04 save database error code:', result.error.code);
    return reply(
      { error: result.error.code === '23505' ? 'IMPORT_RETRY' : 'SAVE_FAILED' },
      result.error.code === '23505' ? 409 : 503,
    );
  }
  return result.data ? reply({ draft: result.data }) : reply({ error: 'DRAFT_CHANGED_OR_UNAVAILABLE' }, 409);
}

export async function DELETE(request: Request): Promise<Response> {
  if (!isSameOriginMutation(request)) return reply({ error: 'ORIGIN_REJECTED' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return reply({ error: 'JSON_REQUIRED' }, 415);
  }
  const access = await database();
  if (!access) return reply({ error: 'SIGN_IN_REQUIRED' }, 401);
  const { db } = access;

  let input: { id: string; revision: number };
  try {
    input = z
      .object({ id: z.uuid(), revision: z.number().int().positive() })
      .strict()
      .parse(JSON.parse(await boundedBody(request, 1024)));
  } catch (error) {
    return error instanceof BodyTooLarge
      ? reply({ error: 'REQUEST_TOO_LARGE' }, 413)
      : reply({ error: 'INVALID_DRAFT' }, 400);
  }
  const result = await db.from('account_drafts').delete().eq('id', input.id).eq('revision', input.revision).select('id');
  return result.error
    ? reply({ error: 'DELETE_FAILED' }, 503)
    : result.data?.length
      ? reply({ success: true })
      : reply({ error: 'DRAFT_CHANGED_OR_UNAVAILABLE' }, 409);
}
