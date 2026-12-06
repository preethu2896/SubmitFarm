import 'server-only';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { authConfiguration } from './config';
import { completionPath, signInPath } from './navigation';
import { createUserDatabase } from '@/lib/supabase/server';
import type { AccountProfile } from '@/types/auth-database';

export interface VerifiedSession { userId: string; sessionId?: string; getToken: () => Promise<string | null>; }
export type AccountState =
  | { state: 'ready'; profile: AccountProfile; isAdmin: boolean }
  | { state: 'needs-profile' }
  | { state: 'blocked' }
  | { state: 'unavailable' };
const contextSchema = z.array(z.object({ profile_id: z.uuid().nullable(), is_admin: z.boolean(), is_blocked: z.boolean() })).length(1);
const profileSchema = z.object({
  id: z.uuid(), handle: z.string(), display_name: z.string(), bio: z.string(),
  avatar_url: z.string().nullable(), country_code: z.string().nullable(),
  created_at: z.string(), updated_at: z.string(),
});

export async function verifiedSession(): Promise<VerifiedSession | null> {
  if (authConfiguration() !== 'ready') return null;
  const session = await auth();
  if (!session.userId) return null;
  return { userId: session.userId, sessionId: session.sessionId ?? undefined, getToken: () => session.getToken() };
}

export async function readAccount(session: VerifiedSession): Promise<AccountState> {
  try {
    const database = createUserDatabase(session.getToken);
    const context = await database.rpc('my_account_context');
    const parsed = contextSchema.safeParse(context.data);
    if (context.error || !parsed.success) return { state: 'unavailable' };
    const own = parsed.data[0];
    if (own.is_blocked) return { state: 'blocked' };
    if (!own.profile_id) return { state: 'needs-profile' };
    const result = await database.from('profiles').select('*').eq('id', own.profile_id).single();
    const profile = profileSchema.safeParse(result.data);
    if (result.error || !profile.success) return { state: 'unavailable' };
    return { state: 'ready', profile: profile.data, isAdmin: own.is_admin };
  } catch { return { state: 'unavailable' }; }
}

export async function accountForPage(returnTo: string): Promise<AccountState | { state: 'preview' }> {
  const configuration = authConfiguration();
  if (configuration === 'preview') return { state: 'preview' };
  if (configuration !== 'ready') return { state: 'unavailable' };
  const session = await verifiedSession();
  if (!session) redirect(signInPath(returnTo));
  const account = await readAccount(session);
  if (account.state === 'needs-profile') redirect(completionPath(returnTo));
  return account;
}
