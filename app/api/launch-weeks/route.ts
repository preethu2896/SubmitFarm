import { createClient } from '@supabase/supabase-js';
import { supabasePublicConfiguration } from '@/lib/auth/config';
import type { AuthDatabase } from '@/types/auth-database';

export const dynamic = 'force-dynamic';

export async function GET(): Promise<Response> {
  const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };
  const unavailable = () => Response.json({ error: 'AVAILABILITY_UNAVAILABLE' }, { status: 503, headers });
  const config = supabasePublicConfiguration();
  if (!config) return unavailable();

  try {
    const db = createClient<AuthDatabase>(config.url, config.key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const { data, error } = await db.rpc('read_launch_week_availability')
      .abortSignal(AbortSignal.timeout(5000));
    return error ? unavailable() : Response.json({ weeks: data }, { headers });
  } catch {
    return unavailable();
  }
}
