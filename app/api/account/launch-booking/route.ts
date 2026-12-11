import { z } from 'zod';
import { readAccount, verifiedSession } from '@/lib/auth/account';
import { isSameOriginMutation } from '@/lib/auth/navigation';
import { boundedBody, BodyTooLarge } from '@/lib/auth/request-body';
import { createUserDatabase } from '@/lib/supabase/server';

const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const reply = (data: unknown, status = 200): Response => Response.json(data, { status, headers });
const inputSchema = z.object({ productId: z.uuid() }).strict();

export async function POST(request: Request): Promise<Response> {
  if (!isSameOriginMutation(request)) return reply({ error: 'ORIGIN_REJECTED' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply({ error: 'JSON_REQUIRED' }, 415);

  const session = await verifiedSession();
  if (!session) return reply({ error: 'SIGN_IN_REQUIRED' }, 401);
  const account = await readAccount(session);
  if (account.state !== 'ready') return reply({ error: 'ACCOUNT_UNAVAILABLE' }, 403);

  let input: z.infer<typeof inputSchema>;
  try {
    input = inputSchema.parse(JSON.parse(await boundedBody(request, 1024)));
  } catch (error) {
    return error instanceof BodyTooLarge ? reply({ error: 'REQUEST_TOO_LARGE' }, 413) : reply({ error: 'INVALID_PRODUCT' }, 400);
  }

  const db = createUserDatabase(session.getToken);
  const cancelled = await db.rpc('cancel_founding_free_booking', { p_product_id: input.productId });
  if (cancelled.error) return reply({ error: 'BOOKING_UNAVAILABLE', message: 'Could not cancel the booking. Try again.' }, 503);
  if (!cancelled.data) {
    return reply({ error: 'BOOKING_LOCKED', message: 'This booking cannot be cancelled. Check its status and cutoff.' }, 409);
  }
  return reply({ cancelled: true });
}
