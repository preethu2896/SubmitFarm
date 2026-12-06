import { SignUp } from '@clerk/nextjs';
import { GoogleAccess } from '@/components/auth/google-access';
import Link from 'next/link';
import { authConfiguration } from '@/lib/auth/config';
import { completionPath, safeReturnPath, signInPath } from '@/lib/auth/navigation';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata('Create an account', 'Create a SubmitFarm account, then choose your public maker name and handle.', '/signup', true);
export const dynamic = 'force-dynamic';
export default async function SignUpPage({ searchParams, params: routeParams }: {
  params: Promise<{ "sign-up"?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<React.JSX.Element> {
  const params = await searchParams;
  const returnTo = safeReturnPath(params.returnTo);
  if (authConfiguration() !== 'ready') return <div className="wrap page-section"><section className="auth-panel">
    <h1>Account creation is not available yet.</h1><p>Local drafts remain on your device. No account or listing is created by saving one.</p>
    <Link className="button" href="/submit">Prepare a local draft</Link></section></div>;
  const segments = (await routeParams)['sign-up'];
  if (segments?.[0] === 'verify') return <div className="access-page"><SignUp routing="path" path="/signup/verify" signInUrl={signInPath(returnTo).replace('/signin?', '/signin/verify?')} forceRedirectUrl={completionPath(returnTo)} signInForceRedirectUrl={completionPath(returnTo)} /></div>;
  return <div className="access-page"><GoogleAccess returnTo={returnTo} createAccount /></div>;
}
