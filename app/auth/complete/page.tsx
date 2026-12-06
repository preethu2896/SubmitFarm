import { redirect } from 'next/navigation';
import { authConfiguration } from '@/lib/auth/config';
import { readAccount, verifiedSession } from '@/lib/auth/account';
import { safeReturnPath, signInPath } from '@/lib/auth/navigation';
import { AccountSetup } from '@/components/auth/account-setup';
import { AccountNotice } from '@/components/auth/account-notice';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata('Connect your account', 'Private account setup.', '/auth/complete', true);
export const dynamic = 'force-dynamic';
export default async function CompleteAccount({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<React.JSX.Element> {
  const params = await searchParams;
  const returnTo = safeReturnPath(params.returnTo);
  if (authConfiguration() !== 'ready') return <div className="wrap page-section"><AccountNotice /></div>;
  const session = await verifiedSession();
  if (!session) redirect(signInPath(returnTo));
  const account = await readAccount(session);
  if (account.state === 'ready') redirect(returnTo);
  if (account.state !== 'needs-profile') return <div className="wrap page-section"><AccountNotice blocked={account.state === 'blocked'} /></div>;
  return <div className="wrap page-section"><section className="auth-panel"><h1>Choose your maker profile.</h1>
    <AccountSetup returnTo={returnTo} /></section></div>;
}
