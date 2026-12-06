import { authConfiguration } from '@/lib/auth/config';
import { readAccount, verifiedSession } from '@/lib/auth/account';

export const dynamic = 'force-dynamic';
export async function GET(): Promise<Response> {
  const options = { headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' } };
  if (authConfiguration() !== 'ready') return Response.json({ error: 'AUTH_NOT_CONFIGURED' }, { ...options, status: 503 });
  const session = await verifiedSession();
  if (!session) return Response.json({ error: 'SIGN_IN_REQUIRED' }, { ...options, status: 401 });
  const account = await readAccount(session);
  if (account.state === 'unavailable') return Response.json({ error: 'ACCOUNT_UNAVAILABLE' }, { ...options, status: 503 });
  if (account.state === 'blocked') return Response.json({ error: 'ACCOUNT_DISABLED' }, { ...options, status: 403 });
  if (account.state === 'needs-profile') return Response.json({ state: 'needs-profile' }, options);
  return Response.json({ state: account.state, profile: account.profile, isAdmin: account.isAdmin }, options);
}
