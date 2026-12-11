import { z } from 'zod';
import { readAccount, verifiedSession } from '@/lib/auth/account';
import { isSameOriginMutation } from '@/lib/auth/navigation';
import { boundedBody, BodyTooLarge } from '@/lib/auth/request-body';
import { isPublicWebUrl } from '@/lib/drafts';
import { findWebsiteListing } from '@/lib/products/website-listing';
import { createUserDatabase } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const reply = (data: unknown, status = 200): Response => Response.json(data, { status, headers });
const inputSchema = z.object({ website: z.string().trim().min(1).max(2048).refine(isPublicWebUrl) }).strict();

export async function POST(request: Request): Promise<Response> {
  if (!isSameOriginMutation(request)) return reply({ error: 'ORIGIN_REJECTED' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply({ error: 'JSON_REQUIRED' }, 415);

  let website: string;
  try {
    website = inputSchema.parse(JSON.parse(await boundedBody(request, 4096))).website;
  } catch (error) {
    return error instanceof BodyTooLarge ? reply({ error: 'REQUEST_TOO_LARGE' }, 413) : reply({ error: 'INVALID_URL' }, 400);
  }

  try {
    const session = await verifiedSession();
    const account = session ? await readAccount(session) : null;
    const ready = account?.state === 'ready';
    const db = createUserDatabase(ready && session ? session.getToken : async () => null);
    const listing = await findWebsiteListing(db, website, ready ? account.profile.id : undefined);
    return listing ? reply({ error: 'DUPLICATE_URL', ...listing }, 409) : reply({ available: true });
  } catch {
    return reply({ error: 'WEBSITE_CHECK_UNAVAILABLE' }, 503);
  }
}
