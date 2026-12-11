import 'server-only';
import { verifiedSession } from '@/lib/auth/account';
import { createUserDatabase } from '@/lib/supabase/server';
import type { WeeklyVoteMode } from '@/lib/products/weekly-votes';

export async function getWeeklyVoteViewer(): Promise<Record<string, WeeklyVoteMode> | 'guest' | 'unavailable'> {
  try {
    const session = await verifiedSession();
    if (!session) return 'guest';
    const result = await createUserDatabase(session.getToken).rpc('read_my_weekly_votes')
      .abortSignal(AbortSignal.timeout(5000));
    if (result.error) return 'unavailable';
    return Object.fromEntries(result.data.map(row => [
      row.product_id, row.is_own ? 'own' : row.voted ? 'voted' : 'can-vote',
    ]));
  } catch {
    return 'unavailable';
  }
}
