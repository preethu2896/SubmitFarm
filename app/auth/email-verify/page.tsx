import { EmailVerification } from '@/components/auth/email-verification';
import { AccountNotice } from '@/components/auth/account-notice';
import { authConfiguration } from '@/lib/auth/config';
import { safeReturnPath } from '@/lib/auth/navigation';

export const metadata = { title: 'Verify your email', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';
export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<React.JSX.Element> {
  const params = await searchParams;
  return <div className="access-page">{authConfiguration() === 'ready' ? <EmailVerification flow={params.flow === 'sign-up' ? 'sign-up' : 'sign-in'} returnTo={safeReturnPath(params.returnTo)} /> : <AccountNotice />}</div>;
}
