import { currentUser } from '@clerk/nextjs/server';
import { z } from 'zod';
import { authConfiguration } from '@/lib/auth/config';
import { readAccount, verifiedSession } from '@/lib/auth/account';
import { isSameOriginMutation } from '@/lib/auth/navigation';
import { createServiceDatabase } from '@/lib/supabase/server';
import { boundedBody, BodyTooLarge } from '@/lib/auth/request-body';

export const dynamic = 'force-dynamic';
const inputSchema = z.object({
  displayName: z.string().trim().min(1).max(80),
  handle: z.string().regex(/^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$/),
}).strict();

export async function POST(request: Request): Promise<Response> {
  const options = { headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' } };
  const fail = (error: string, status: number): Response => Response.json({ error }, { ...options, status });
  if (authConfiguration() !== 'ready') return fail('AUTH_NOT_CONFIGURED', 503);
  if (!isSameOriginMutation(request)) return fail('ORIGIN_REJECTED', 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return fail('JSON_REQUIRED', 415);
  const session = await verifiedSession();
  if (!session) return fail('SIGN_IN_REQUIRED', 401);
  let input: z.infer<typeof inputSchema>;
  try {
    const text = await boundedBody(request, 4096);
    const parsed = inputSchema.safeParse(JSON.parse(text));
    if (!parsed.success) return fail('INVALID_PROFILE', 400);
    input = parsed.data;
  } catch (error) { return fail(error instanceof BodyTooLarge ? 'REQUEST_TOO_LARGE' : 'INVALID_PROFILE', error instanceof BodyTooLarge ? 413 : 400); }
  const account = await readAccount(session);
  if (account.state === 'blocked') return fail('ACCOUNT_DISABLED', 403);
  if (account.state === 'unavailable') return fail('ACCOUNT_UNAVAILABLE', 503);
  if (account.state === 'ready') return Response.json({ success: true }, options);
  try {
    // Fetch the live provider user as well: a deleted/mismatched user cannot bootstrap.
    const user = await currentUser();
    if (!user || user.id !== session.userId) return fail('SIGN_IN_REQUIRED', 401);
    const service = createServiceDatabase();
    const result = await service.rpc('provision_profile', {
      clerk_subject: session.userId,
      profile_handle: input.handle,
      profile_name: input.displayName,
    });
    if (result.error?.code === '23505') return fail('HANDLE_UNAVAILABLE', 409);
    if (result.error?.code === '28000') return fail('ACCOUNT_DISABLED', 403);
    if (result.error) return fail('ACCOUNT_SETUP_UNAVAILABLE', 503);
    const verified = await readAccount(session);
    if (verified.state !== 'ready') return fail('ACCOUNT_SETUP_UNAVAILABLE', 503);
    return Response.json({ success: true }, options);
  } catch { return fail('ACCOUNT_SETUP_UNAVAILABLE', 503); }
}
