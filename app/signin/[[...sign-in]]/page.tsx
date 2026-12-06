import type { Metadata } from 'next';
import { SignIn } from '@clerk/nextjs';
import { GoogleAccess } from '@/components/auth/google-access';
import Link from 'next/link';
import { authConfiguration } from '@/lib/auth/config';
import { completionPath, safeReturnPath } from '@/lib/auth/navigation';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata('Sign in', 'Sign in to your SubmitFarm workspace. Product publication and feedback still follow the launch requirements.', '/signin', true);
export const dynamic = 'force-dynamic';
export default async function SignInPage({ searchParams, params: routeParams }: {
  params: Promise<{ "sign-in"?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<React.JSX.Element> {
  const params = await searchParams;
  const returnTo = safeReturnPath(params.returnTo);
  const state = authConfiguration();
  if (state !== 'ready') return <div className="wrap page-section"><section className="auth-panel">
    <h1>{state === 'preview' ? 'Sign-in is not connected yet.' : 'Sign-in is temporarily unavailable.'}</h1>
    <p>{state === 'preview' ? 'You can explore sample products and prepare a draft in this browser. No account is created by saving a local draft.' : 'Account setup needs attention. Your local draft is unchanged.'}</p>
    <Link className="button" href="/submit">Prepare a local draft</Link><Link className="button button-secondary" href="/products">Explore products</Link>
  </section></div>;
  const segments = (await routeParams)['sign-in'];
  if (segments?.[0] === 'verify') return <div className="access-page"><SignIn routing="path" path="/signin/verify" signUpUrl={`/signup/verify?returnTo=${encodeURIComponent(returnTo)}`} forceRedirectUrl={completionPath(returnTo)} signUpForceRedirectUrl={completionPath(returnTo)} /></div>;
  return <div className="access-page"><GoogleAccess returnTo={returnTo} /></div>;
}
