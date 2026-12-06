import { readAccount, verifiedSession } from '@/lib/auth/account';
import { isSameOriginMutation } from '@/lib/auth/navigation';
import { BodyTooLarge, boundedBody } from '@/lib/auth/request-body';
import { isMissingModerationSetup, reportInputSchema } from '@/lib/products/moderation';
import { createServiceDatabase, createUserDatabase } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const reply = (data: unknown, status = 200): Response => Response.json(data, { status, headers });

export async function GET(): Promise<Response> {
  const session = await verifiedSession();
  if (!session) return reply({ error: 'SIGN_IN_REQUIRED' }, 401);
  const account = await readAccount(session);
  if (account.state !== 'ready') return reply({ error: 'SIGN_IN_REQUIRED' }, 401);

  const userDb = createUserDatabase(session.getToken);
  const result = await userDb
    .from('product_reports')
    .select('id,product_id,reason,details,evidence_url,status,resolution_note,created_at,resolved_at')
    .order('created_at', { ascending: false })
    .limit(50);

  if (result.error) {
    return isMissingModerationSetup(result.error)
      ? reply({ error: 'MODERATION_NOT_CONFIGURED' }, 503)
      : reply({ error: 'REPORTS_UNAVAILABLE' }, 503);
  }

  return reply({
    reports: (result.data ?? []).map(row => ({
      id: row.id,
      productId: row.product_id,
      reason: row.reason,
      details: row.details,
      evidenceUrl: row.evidence_url,
      status: row.status,
      resolutionNote: row.resolution_note,
      createdAt: row.created_at,
      resolvedAt: row.resolved_at,
    })),
  });
}

export async function POST(request: Request): Promise<Response> {
  if (!isSameOriginMutation(request)) return reply({ error: 'ORIGIN_REJECTED' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return reply({ error: 'JSON_REQUIRED' }, 415);
  }

  const session = await verifiedSession();
  if (!session) return reply({ error: 'SIGN_IN_REQUIRED' }, 401);
  const account = await readAccount(session);
  if (account.state !== 'ready') return reply({ error: 'SIGN_IN_REQUIRED' }, 401);

  let parsed;
  try {
    parsed = reportInputSchema.parse(JSON.parse(await boundedBody(request, 6000)));
  } catch (error) {
    return error instanceof BodyTooLarge
      ? reply({ error: 'REQUEST_TOO_LARGE' }, 413)
      : reply({ error: 'INVALID_REPORT' }, 400);
  }

  const targetCheck = await createServiceDatabase()
    .from('products')
    .select('id')
    .eq('id', parsed.productId)
    .maybeSingle();

  if (targetCheck.error) {
    return isMissingModerationSetup(targetCheck.error)
      ? reply({ error: 'MODERATION_NOT_CONFIGURED' }, 503)
      : reply({ error: 'REPORTS_UNAVAILABLE' }, 503);
  }
  if (!targetCheck.data) {
    return reply({ error: 'PRODUCT_NOT_FOUND' }, 404);
  }

  const userDb = createUserDatabase(session.getToken);
  const inserted = await userDb
    .from('product_reports')
    .insert({
      product_id: parsed.productId,
      reason: parsed.reason,
      details: parsed.details,
      evidence_url: parsed.evidenceUrl ? parsed.evidenceUrl : null,
    })
    .select('id,product_id,reason,status,created_at')
    .single();

  if (inserted.error) {
    if (isMissingModerationSetup(inserted.error)) {
      return reply({ error: 'MODERATION_NOT_CONFIGURED' }, 503);
    }
    if (inserted.error.code === '23505') {
      return reply(
        {
          error: 'REPORT_ALREADY_OPEN',
          message: 'You already have an open report of this type for that product.',
        },
        409,
      );
    }
    return reply({ error: 'REPORT_FAILED' }, 503);
  }

  return reply(
    {
      report: {
        id: inserted.data.id,
        productId: inserted.data.product_id,
        reason: inserted.data.reason,
        status: inserted.data.status,
        createdAt: inserted.data.created_at,
      },
    },
    201,
  );
}
