import 'server-only';
import crypto from 'node:crypto';

export const TEST_DRIVE_MIN_SECONDS = 15;
export const TEST_DRIVE_TTL_MS = 30 * 60 * 1000;
export const TEST_DRIVE_COOKIE_NAME = 'sf_td_challenge';

export class MissingSigningKeyError extends Error {
  constructor() {
    super('Test-drive challenge signing secret is not configured.');
    this.name = 'MissingSigningKeyError';
  }
}

function resolveSigningKey(): Buffer {
  const base =
    process.env.TEST_DRIVE_SIGNING_SECRET?.trim() ||
    process.env.CLERK_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim();

  if (!base) {
    throw new MissingSigningKeyError();
  }

  return crypto.createHash('sha256').update(`submitfarm-b07-test-drive-v1:${base}`).digest();
}

export function hashChallengeNonce(nonce: string): string {
  return crypto.createHash('sha256').update(nonce).digest('hex');
}

export function signChallengeRecord(params: {
  sessionId: string;
  testerId: string;
  productId: string;
  clerkSessionId: string;
  nonceHash: string;
  startedAtIso: string;
  expiresAtIso: string;
}): string {
  const key = resolveSigningKey();
  const payload = [
    params.sessionId,
    params.testerId,
    params.productId,
    params.clerkSessionId,
    params.nonceHash,
    new Date(params.startedAtIso).getTime().toString(),
    new Date(params.expiresAtIso).getTime().toString(),
  ].join('|');

  return crypto.createHmac('sha256', key).update(payload).digest('hex');
}

export function issueSignedChallengeMaterial(params: {
  sessionId: string;
  testerId: string;
  productId: string;
  clerkSessionId: string;
  startedAt?: Date;
}): {
  nonce: string;
  nonceHash: string;
  signature: string;
  startedAtIso: string;
  minimumReadyAtIso: string;
  expiresAtIso: string;
  challengeToken: string;
} {
  const startedAt = params.startedAt ?? new Date();
  const minimumReadyAt = new Date(startedAt.getTime() + TEST_DRIVE_MIN_SECONDS * 1000);
  const expiresAt = new Date(startedAt.getTime() + TEST_DRIVE_TTL_MS);

  const startedAtIso = startedAt.toISOString();
  const minimumReadyAtIso = minimumReadyAt.toISOString();
  const expiresAtIso = expiresAt.toISOString();

  const nonce = crypto.randomBytes(32).toString('hex');
  const nonceHash = hashChallengeNonce(nonce);
  const signature = signChallengeRecord({
    sessionId: params.sessionId,
    testerId: params.testerId,
    productId: params.productId,
    clerkSessionId: params.clerkSessionId,
    nonceHash,
    startedAtIso,
    expiresAtIso,
  });

  return {
    nonce,
    nonceHash,
    signature,
    startedAtIso,
    minimumReadyAtIso,
    expiresAtIso,
    challengeToken: `${params.sessionId}.${nonce}`,
  };
}

export function verifyChallengeBinding(params: {
  sessionId: string;
  testerId: string;
  productId: string;
  clerkSessionId: string;
  startedAtIso: string;
  expiresAtIso: string;
  expectedNonceHash: string;
  expectedSignature: string;
  presentedNonce: string;
}): boolean {
  if (!/^[0-9a-f]{64}$/i.test(params.presentedNonce)) return false;

  const computedHash = hashChallengeNonce(params.presentedNonce);
  const aHash = Buffer.from(computedHash, 'hex');
  const bHash = Buffer.from(params.expectedNonceHash, 'hex');
  if (aHash.length !== bHash.length || !crypto.timingSafeEqual(aHash, bHash)) {
    return false;
  }

  let expectedSig: string;
  try {
    expectedSig = signChallengeRecord({
      sessionId: params.sessionId,
      testerId: params.testerId,
      productId: params.productId,
      clerkSessionId: params.clerkSessionId,
      nonceHash: computedHash,
      startedAtIso: params.startedAtIso,
      expiresAtIso: params.expiresAtIso,
    });
  } catch {
    return false;
  }

  const aSig = Buffer.from(expectedSig, 'hex');
  const bSig = Buffer.from(params.expectedSignature, 'hex');
  return aSig.length === bSig.length && crypto.timingSafeEqual(aSig, bSig);
}

export function parseChallengeToken(rawToken: string): { sessionId: string; nonce: string } | null {
  const parts = rawToken.trim().split('.');
  if (parts.length !== 2) return null;
  const [sessionId, nonce] = parts;
  if (!/^[0-9a-f-]{36}$/i.test(sessionId) || !/^[0-9a-f]{64}$/i.test(nonce)) return null;
  return { sessionId, nonce };
}

export function extractChallengeCookie(cookieHeader: string | null): { sessionId: string; nonce: string } | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const trimmed = part.trim();
    if (!trimmed.startsWith(`${TEST_DRIVE_COOKIE_NAME}=`)) continue;
    const rawValue = trimmed.slice(TEST_DRIVE_COOKIE_NAME.length + 1);
    return parseChallengeToken(decodeURIComponent(rawValue));
  }
  return null;
}

export function isMissingTestDriveSetup(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  const msg = (error.message ?? '').toLowerCase();
  return (
    error.code === '42P01' ||
    error.code === '42883' ||
    error.code === 'PGRST205' ||
    error.code === 'PGRST202' ||
    msg.includes('test_challenges') ||
    msg.includes('issue_test_challenge')
  );
}
