import crypto from 'node:crypto';
import { z } from 'zod';
import { readAccount, verifiedSession } from '@/lib/auth/account';
import { isSameOriginMutation } from '@/lib/auth/navigation';
import { BodyTooLarge, boundedBody } from '@/lib/auth/request-body';
import {
  isMissingTestDriveSetup,
  issueSignedChallengeMaterial,
  MissingSigningKeyError,
  TEST_DRIVE_COOKIE_NAME,
  TEST_DRIVE_MIN_SECONDS,
  TEST_DRIVE_TTL_MS,
} from '@/lib/test-drive/challenge';
import { createServiceDatabase } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const privateHeaders = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow',
};

const reply = (data: unknown, status = 200, extraHeaders?: HeadersInit): Response =>
  Response.json(data, {
    status,
    headers: { ...privateHeaders, ...(extraHeaders ?? {}) },
  });

const startSchema = z.object({ productId: z.uuid() }).strict();

export async function GET(): Promise<Response> {
  const session = await verifiedSession();
  if (!session) return reply({ error: 'SIGN_IN_REQUIRED' }, 401);
  const account = await readAccount(session);
  if (account.state === 'blocked') return reply({ error: 'ACCOUNT_DISABLED' }, 403);
  if (account.state !== 'ready') return reply({ error: 'SIGN_IN_REQUIRED' }, 401);

  const serviceDb = createServiceDatabase();
  const now = new Date();
  const nowIso = now.toISOString();

  // Lazily mark expired active challenge before reading current state.
  await serviceDb
    .from('test_challenges')
    .update({ status: 'expired' })
    .eq('tester_id', account.profile.id)
    .eq('status', 'active')
    .lte('expires_at', nowIso);

  const [activeRes, targetsRes] = await Promise.all([
    serviceDb
      .from('test_challenges')
      .select('id,product_id,target_url,minimum_seconds,started_at,minimum_ready_at,expires_at,status')
      .eq('tester_id', account.profile.id)
      .eq('status', 'active')
      .maybeSingle(),
    serviceDb
      .from('products')
      .select('id,slug,name,tagline,website_url,pricing,completed_test_count,published_at')
      .eq('status', 'published')
      .eq('is_sample', false)
      .neq('maker_id', account.profile.id)
      .lte('published_at', nowIso)
      .order('completed_test_count', { ascending: true })
      .order('published_at', { ascending: false })
      .limit(25),
  ]);

  if (activeRes.error || targetsRes.error) {
    const err = activeRes.error ?? targetsRes.error;
    return isMissingTestDriveSetup(err)
      ? reply({ error: 'TEST_DRIVE_NOT_CONFIGURED' }, 503)
      : reply({ error: 'TEST_DRIVE_UNAVAILABLE' }, 503);
  }

  const active = activeRes.data;
  const activeSession = active
    ? {
        sessionId: active.id,
        productId: active.product_id,
        targetUrl: active.target_url,
        minimumSeconds: active.minimum_seconds,
        startedAt: active.started_at,
        minimumReadyAt: active.minimum_ready_at,
        expiresAt: active.expires_at,
        remainingSeconds: Math.max(
          0,
          Math.ceil((new Date(active.minimum_ready_at).getTime() - now.getTime()) / 1000),
        ),
        readyForFeedback: now.getTime() >= new Date(active.minimum_ready_at).getTime(),
      }
    : null;

  return reply({
    activeSession,
    eligibleProducts: (targetsRes.data ?? []).map(p => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      tagline: p.tagline,
      websiteUrl: p.website_url,
      pricing: p.pricing,
      completedTestCount: p.completed_test_count,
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
  if (account.state === 'blocked') return reply({ error: 'ACCOUNT_DISABLED' }, 403);
  if (account.state !== 'ready') return reply({ error: 'SIGN_IN_REQUIRED' }, 401);

  let parsed: z.infer<typeof startSchema>;
  try {
    parsed = startSchema.parse(JSON.parse(await boundedBody(request, 2048)));
  } catch (error) {
    return error instanceof BodyTooLarge
      ? reply({ error: 'REQUEST_TOO_LARGE' }, 413)
      : reply({ error: 'INVALID_TEST_DRIVE_REQUEST' }, 400);
  }

  const challengeId = crypto.randomUUID();
  const clerkSessionId = session.sessionId ?? session.userId;

  let material: ReturnType<typeof issueSignedChallengeMaterial>;
  try {
    material = issueSignedChallengeMaterial({
      sessionId: challengeId,
      testerId: account.profile.id,
      productId: parsed.productId,
      clerkSessionId,
    });
  } catch (error) {
    if (error instanceof MissingSigningKeyError) {
      return reply({ error: 'TEST_DRIVE_NOT_CONFIGURED' }, 503);
    }
    throw error;
  }

  const serviceDb = createServiceDatabase();
  const issued = await serviceDb.rpc('issue_test_challenge', {
    p_id: challengeId,
    p_tester_id: account.profile.id,
    p_product_id: parsed.productId,
    p_clerk_session_id: clerkSessionId,
    p_nonce_hash: material.nonceHash,
    p_signature: material.signature,
    p_started_at: material.startedAtIso,
    p_expires_at: material.expiresAtIso,
  });

  if (issued.error) {
    if (isMissingTestDriveSetup(issued.error)) {
      return reply({ error: 'TEST_DRIVE_NOT_CONFIGURED' }, 503);
    }
    const msg = issued.error.message ?? '';
    if (msg.includes('PRODUCT_NOT_FOUND')) {
      return reply({ error: 'PRODUCT_NOT_FOUND', message: 'Product not found.' }, 404);
    }
    if (msg.includes('SELF_TEST_FORBIDDEN')) {
      return reply(
        { error: 'SELF_TEST_FORBIDDEN', message: 'You cannot start a test-drive on your own product.' },
        403,
      );
    }
    if (msg.includes('TARGET_NOT_ELIGIBLE')) {
      return reply(
        {
          error: 'TARGET_NOT_ELIGIBLE',
          message: 'Only live published products by other makers are eligible for test-drives.',
        },
        400,
      );
    }
    if (msg.includes('ALREADY_TESTED_TODAY')) {
      return reply(
        {
          error: 'ALREADY_TESTED_TODAY',
          message: 'You already completed a test-drive for this product today (UTC).',
        },
        409,
      );
    }
    return reply({ error: 'TEST_DRIVE_START_FAILED' }, 503);
  }

  const row = issued.data?.[0];
  if (!row) return reply({ error: 'TEST_DRIVE_START_FAILED' }, 503);

  const isSecure = request.url.startsWith('https://');
  const maxAgeSeconds = Math.floor(TEST_DRIVE_TTL_MS / 1000);
  const cookieParts = [
    `${TEST_DRIVE_COOKIE_NAME}=${encodeURIComponent(material.challengeToken)}`,
    'Path=/api/test-drive',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isSecure) cookieParts.push('Secure');

  return reply(
    {
      sessionId: row.session_id,
      targetUrl: row.target_url,
      minimumSeconds: TEST_DRIVE_MIN_SECONDS,
      expiresAt: row.expires_at,
      startedAt: row.started_at,
      minimumReadyAt: row.minimum_ready_at,
      challengeToken: material.challengeToken,
    },
    201,
    { 'Set-Cookie': cookieParts.join('; ') },
  );
}
