import { z } from 'zod';
import { verifiedSession } from '@/lib/auth/account';
import { isSameOriginMutation } from '@/lib/auth/navigation';
import { BodyTooLarge, boundedBody } from '@/lib/auth/request-body';
import { createUserDatabase } from '@/lib/supabase/server';

const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const reply = (data: unknown, status = 200) => Response.json(data, { status, headers });
const inputSchema = z.object({ productId: z.uuid(), voted: z.boolean() }).strict();
const failures: Record<string, { status: number; message: string }> = {
  VOTER_UNAVAILABLE: { status: 403, message: 'An active SubmitFarm account is required to vote.' },
  PRODUCT_UNAVAILABLE: { status: 404, message: 'This launch is unavailable for voting.' },
  SELF_VOTE: { status: 403, message: 'You cannot vote for your own product.' },
  VOTING_CLOSED: { status: 409, message: 'Voting has closed for this launch week.' },
  VOTE_RATE_LIMITED: { status: 429, message: 'Please wait a minute before voting again.' },
};

export async function POST(request: Request): Promise<Response> {
  if (!isSameOriginMutation(request)) return reply({ error: 'ORIGIN_REJECTED' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply({ error: 'JSON_REQUIRED' }, 415);
  const session = await verifiedSession();
  if (!session) return reply({ error: 'SIGN_IN_REQUIRED' }, 401);

  let input: z.infer<typeof inputSchema>;
  try {
    input = inputSchema.parse(JSON.parse(await boundedBody(request, 1024)));
  } catch (error) {
    return error instanceof BodyTooLarge ? reply({ error: 'REQUEST_TOO_LARGE' }, 413) : reply({ error: 'INVALID_VOTE' }, 400);
  }

  try {
    const result = await createUserDatabase(session.getToken).rpc('set_weekly_launch_vote', {
      p_product_id: input.productId, p_voted: input.voted,
    }).single();
    if (result.error || !result.data) {
      const code = result.error?.message;
      const failure = code && Object.hasOwn(failures, code) ? failures[code] : null;
      return failure
        ? reply({ error: code, message: failure.message }, failure.status)
        : reply({ error: 'VOTING_UNAVAILABLE', message: 'Voting is temporarily unavailable.' }, 503);
    }
    return reply({ voted: result.data.voted, voteCount: result.data.vote_count });
  } catch {
    return reply({ error: 'VOTING_UNAVAILABLE', message: 'Voting is temporarily unavailable.' }, 503);
  }
}
