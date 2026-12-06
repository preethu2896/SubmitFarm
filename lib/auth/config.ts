export type AuthConfiguration = 'preview' | 'ready' | 'invalid';
export type Environment = Readonly<Record<string, string | undefined>>;

/** No secret values leave this function. Absent keys never trigger Clerk keyless setup. */
export function authConfiguration(env: Environment = process.env): AuthConfiguration {
  const publishable = env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim();
  const secret = env.CLERK_SECRET_KEY?.trim();
  if (!publishable && !secret) return 'preview';
  if (!publishable || !secret) return 'invalid';
  const mode = publishable.startsWith('pk_test_') ? 'test' : publishable.startsWith('pk_live_') ? 'live' : null;
  return mode && secret.startsWith(`sk_${mode}_`) ? 'ready' : 'invalid';
}

export function supabasePublicConfiguration(env: Environment = process.env): { url: string; key: string } | null {
  const endpoint = env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!endpoint || !key || !key.startsWith('sb_publishable_')) return null;
  try {
    const url = new URL(endpoint);
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') return null;
    return { url: url.origin, key };
  } catch { return null; }
}

export function authorizedParties(env: Environment = process.env): string[] {
  try {
    const origin = new URL(env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').origin;
    return env.NODE_ENV === 'production' ? [origin] : [...new Set([origin, 'http://localhost:3000', 'http://127.0.0.1:3000'])];
  } catch { return []; }
}
