import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { supabasePublicConfiguration } from '@/lib/auth/config';
import type { AuthDatabase } from '@/types/auth-database';

function uncachedFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  return fetch(input, { ...init, cache: 'no-store' });
}

/** Per-request Clerk token, with ordinary publishable key/RLS; never service-role fallback. */
export function createUserDatabase(getToken: () => Promise<string | null>): SupabaseClient<AuthDatabase> {
  const configuration = supabasePublicConfiguration();
  if (!configuration) throw new Error('SUPABASE_CONFIGURATION_UNAVAILABLE');
  return createClient<AuthDatabase>(configuration.url, configuration.key, {
    accessToken: getToken,
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: uncachedFetch },
  });
}

/** For narrow verified-identity provisioning/deletion only; never return to clients. */
export function createServiceDatabase(): SupabaseClient<AuthDatabase> {
  const configuration = supabasePublicConfiguration();
  const secret = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!configuration || !secret?.startsWith('sb_secret_')) throw new Error('SUPABASE_SERVICE_CONFIGURATION_UNAVAILABLE');
  return createClient<AuthDatabase>(configuration.url, secret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: uncachedFetch },
  });
}
