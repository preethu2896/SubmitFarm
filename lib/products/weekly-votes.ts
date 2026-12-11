import { createClient } from '@supabase/supabase-js';
import { supabasePublicConfiguration } from '@/lib/auth/config';
import { currentLaunchWeekStart } from '@/lib/launch-week-preview';
import type { AuthDatabase } from '@/types/auth-database';

export type WeeklyVoteResult = AuthDatabase['public']['Functions']['read_weekly_launch_votes']['Returns'][number];
export type WeeklyVoteMode = 'guest' | 'own' | 'voted' | 'can-vote' | 'unavailable';

function publicDatabase() {
  const config = supabasePublicConfiguration();
  return config ? createClient<AuthDatabase>(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
  }) : null;
}

export async function readWeeklyVoteResults(weekStart: string): Promise<WeeklyVoteResult[] | null> {
  try {
    const db = publicDatabase();
    if (!db) return null;
    const { data, error } = await db.rpc('read_weekly_launch_votes', { p_week_start: weekStart })
      .abortSignal(AbortSignal.timeout(5000));
    return error ? null : data;
  } catch {
    return null;
  }
}

export async function readClosedLaunchWeeks(): Promise<string[] | null> {
  try {
    const db = publicDatabase();
    if (!db) return null;
    const { data, error } = await db.rpc('read_closed_launch_weeks').abortSignal(AbortSignal.timeout(5000));
    return error ? null : data.map(row => row.week_start);
  } catch {
    return null;
  }
}

export async function readArchivedLaunchWeek(weekStart: string): Promise<WeeklyVoteResult[] | null> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(weekStart)) return null;
  const weeks = await readClosedLaunchWeeks();
  return weeks?.includes(weekStart) ? readWeeklyVoteResults(weekStart) : null;
}

export async function readPreviousWeekLeaders(now = new Date()): Promise<{ week: string; leaders: WeeklyVoteResult[] }> {
  const previousWeek = new Date(now);
  previousWeek.setUTCDate(previousWeek.getUTCDate() - 7);
  const week = currentLaunchWeekStart(previousWeek);
  const results = await readArchivedLaunchWeek(week);
  const leaders = (results ?? []).filter(result => result.rank_order <= 3)
    .sort((a, b) => a.rank_order - b.rank_order);
  return { week, leaders };
}
