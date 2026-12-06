import { authConfiguration } from '@/lib/auth/config';
import { safeReturnPath } from '@/lib/auth/navigation';
import { SsoCallback } from '@/components/auth/sso-callback';
import { AccountNotice } from '@/components/auth/account-notice';

export const metadata = { title: 'Connecting your account', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';
export default async function CallbackPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<React.JSX.Element> {
  const params = await searchParams;
  return <div className="access-page">{authConfiguration() === 'ready' ? <SsoCallback returnTo={safeReturnPath(params.returnTo)} /> : <AccountNotice />}</div>;
}
