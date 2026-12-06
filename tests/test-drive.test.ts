import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const TESTER_ID = '11111111-1111-4111-8111-111111111111';
const OTHER_ID = '22222222-2222-4222-8222-222222222222';
const PRODUCT_ID = '33333333-3333-4333-8333-333333333333';
const SESSION_ID = '44444444-4444-4444-8444-444444444444';

describe('test-drive challenge cryptographic binding', () => {
  const previousSecret = process.env.TEST_DRIVE_SIGNING_SECRET;

  beforeEach(() => {
    vi.resetModules();
    vi.doMock('server-only', () => ({}));
    process.env.TEST_DRIVE_SIGNING_SECRET = 'unit-test-b07-signing-secret-material';
  });

  afterEach(() => {
    if (previousSecret === undefined) delete process.env.TEST_DRIVE_SIGNING_SECRET;
    else process.env.TEST_DRIVE_SIGNING_SECRET = previousSecret;
  });

  it('binds challenge token to session, tester, product, clerk session, and exact timestamps', async () => {
    const {
      extractChallengeCookie,
      issueSignedChallengeMaterial,
      verifyChallengeBinding,
    } = await import('@/lib/test-drive/challenge');

    const startedAt = new Date('2026-12-06T10:00:00.000Z');
    const issued = issueSignedChallengeMaterial({
      sessionId: SESSION_ID,
      testerId: TESTER_ID,
      productId: PRODUCT_ID,
      clerkSessionId: 'sess_clerk_1',
      startedAt,
    });

    expect(issued.minimumReadyAtIso).toBe('2026-12-06T10:00:15.000Z');
    expect(issued.expiresAtIso).toBe('2026-12-06T10:30:00.000Z');

    const parsedCookie = extractChallengeCookie(`other=1; sf_td_challenge=${encodeURIComponent(issued.challengeToken)}`);
    expect(parsedCookie).toEqual({ sessionId: SESSION_ID, nonce: issued.nonce });

    const baseVerify = {
      sessionId: SESSION_ID,
      testerId: TESTER_ID,
      productId: PRODUCT_ID,
      clerkSessionId: 'sess_clerk_1',
      startedAtIso: issued.startedAtIso,
      expiresAtIso: issued.expiresAtIso,
      expectedNonceHash: issued.nonceHash,
      expectedSignature: issued.signature,
      presentedNonce: issued.nonce,
    };

    expect(verifyChallengeBinding(baseVerify)).toBe(true);
    expect(verifyChallengeBinding({ ...baseVerify, clerkSessionId: 'sess_clerk_stolen' })).toBe(false);
    expect(verifyChallengeBinding({ ...baseVerify, testerId: OTHER_ID })).toBe(false);
    expect(verifyChallengeBinding({ ...baseVerify, productId: OTHER_ID })).toBe(false);
    expect(verifyChallengeBinding({ ...baseVerify, presentedNonce: 'a'.repeat(64) })).toBe(false);
    expect(verifyChallengeBinding({ ...baseVerify, startedAtIso: '2026-12-06T09:59:00.000Z' })).toBe(false);
  });

  it('fails closed when no server signing key is configured', async () => {
    const prevClerk = process.env.CLERK_SECRET_KEY;
    const prevSupa = process.env.SUPABASE_SECRET_KEY;
    delete process.env.TEST_DRIVE_SIGNING_SECRET;
    delete process.env.CLERK_SECRET_KEY;
    delete process.env.SUPABASE_SECRET_KEY;

    try {
      const { issueSignedChallengeMaterial, MissingSigningKeyError } = await import('@/lib/test-drive/challenge');
      expect(() =>
        issueSignedChallengeMaterial({
          sessionId: SESSION_ID,
          testerId: TESTER_ID,
          productId: PRODUCT_ID,
          clerkSessionId: 'sess_1',
        }),
      ).toThrow(MissingSigningKeyError);
    } finally {
      if (prevClerk !== undefined) process.env.CLERK_SECRET_KEY = prevClerk;
      if (prevSupa !== undefined) process.env.SUPABASE_SECRET_KEY = prevSupa;
    }
  });
});

describe('/api/test-drive/start route contracts and guards', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.doMock('server-only', () => ({}));
    process.env.TEST_DRIVE_SIGNING_SECRET = 'unit-test-b07-route-signing-secret-material';
  });

  it('enforces auth, origin, target eligibility, self-test, daily duplicate, and canonical start output', async () => {
    let signedIn = false;
    let rpcErrorMessage: string | null = null;
    let rpcArgs: Record<string, unknown> | null = null;

    vi.doMock('@/lib/auth/account', () => ({
      verifiedSession: vi.fn(async () =>
        signedIn ? { userId: 'user_tester', sessionId: 'sess_live_1', getToken: async () => 'jwt' } : null,
      ),
      readAccount: vi.fn(async () => ({
        state: 'ready',
        isAdmin: false,
        profile: {
          id: TESTER_ID,
          handle: 'tester',
          display_name: 'Tester',
          bio: '',
          avatar_url: null,
          country_code: null,
          created_at: '',
          updated_at: '',
        },
      })),
    }));

    vi.doMock('@/lib/supabase/server', () => ({
      createServiceDatabase: vi.fn(() => ({
        rpc: vi.fn(async (_fn: string, args: Record<string, unknown>) => {
          rpcArgs = args;
          if (rpcErrorMessage) {
            return { data: null, error: { code: 'P0001', message: rpcErrorMessage } };
          }
          return {
            data: [
              {
                session_id: args.p_id,
                target_url: 'https://eligible-product.example',
                minimum_seconds: 15,
                started_at: args.p_started_at,
                minimum_ready_at: new Date(new Date(String(args.p_started_at)).getTime() + 15000).toISOString(),
                expires_at: args.p_expires_at,
              },
            ],
            error: null,
          };
        }),
        from: () => ({
          update: () => ({
            eq: () => ({
              eq: () => ({
                lte: async () => ({ error: null }),
              }),
            }),
          }),
          select: () => ({
            eq: () => ({
              eq: () => ({
                maybeSingle: async () => ({ data: null, error: null }),
                neq: () => ({
                  lte: () => ({
                    order: () => ({
                      order: () => ({
                        limit: async () => ({ data: [], error: null }),
                      }),
                    }),
                  }),
                }),
              }),
            }),
          }),
        }),
      })),
    }));

    const { GET, POST } = await import('@/app/api/test-drive/start/route');

    const startReq = (
      body: unknown,
      opts?: { origin?: string; contentType?: string },
    ): Request =>
      new Request('http://localhost:3000/api/test-drive/start', {
        method: 'POST',
        headers: {
          origin: opts?.origin ?? 'http://localhost:3000',
          'content-type': opts?.contentType ?? 'application/json',
        },
        body: typeof body === 'string' ? body : JSON.stringify(body),
      });

    expect((await GET()).status).toBe(401);
    expect((await POST(startReq({ productId: PRODUCT_ID }))).status).toBe(401);

    signedIn = true;
    expect((await POST(startReq({ productId: PRODUCT_ID }, { origin: 'https://evil.invalid' }))).status).toBe(403);
    expect((await POST(startReq({ productId: PRODUCT_ID }, { contentType: 'text/plain' }))).status).toBe(415);
    expect((await POST(startReq('x'.repeat(2049)))).status).toBe(413);
    expect((await POST(startReq({ productId: 'not-a-uuid' }))).status).toBe(400);

    rpcErrorMessage = 'SELF_TEST_FORBIDDEN';
    expect((await POST(startReq({ productId: PRODUCT_ID }))).status).toBe(403);

    rpcErrorMessage = 'TARGET_NOT_ELIGIBLE';
    expect((await POST(startReq({ productId: PRODUCT_ID }))).status).toBe(400);

    rpcErrorMessage = 'ALREADY_TESTED_TODAY';
    expect((await POST(startReq({ productId: PRODUCT_ID }))).status).toBe(409);

    rpcErrorMessage = 'PRODUCT_NOT_FOUND';
    expect((await POST(startReq({ productId: PRODUCT_ID }))).status).toBe(404);

    rpcErrorMessage = null;
    const okRes = await POST(startReq({ productId: PRODUCT_ID }));
    expect(okRes.status).toBe(201);
    expect(okRes.headers.get('cache-control')).toBe('private, no-store');
    expect(okRes.headers.get('set-cookie')).toContain('sf_td_challenge=');
    expect(okRes.headers.get('set-cookie')).toContain('HttpOnly');

    const json = await okRes.json();
    expect(json).toMatchObject({
      targetUrl: 'https://eligible-product.example',
      minimumSeconds: 15,
    });
    expect(json.sessionId).toMatch(/^[0-9a-f-]{36}$/i);
    expect(new Date(json.expiresAt).getTime()).toBeGreaterThan(Date.now());
    expect(rpcArgs).toMatchObject({
      p_tester_id: TESTER_ID,
      p_product_id: PRODUCT_ID,
      p_clerk_session_id: 'sess_live_1',
    });

    const getRes = await GET();
    expect(getRes.status).toBe(200);
    expect(await getRes.json()).toEqual({ activeSession: null, eligibleProducts: [] });
  });
});
