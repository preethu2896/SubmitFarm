'use client';

import { useSignIn, useUser } from '@clerk/nextjs';
import Link from 'next/link';
import { useState } from 'react';
import { completionPath, safeReturnPath } from '@/lib/auth/navigation';
import { authFailureMessage } from '@/lib/auth/email-flow';
import { EmailAccess } from './email-access';
import { BrandMark } from '@/components/ui/logo';

export function GoogleAccess({ returnTo, createAccount = false }: { returnTo: string; createAccount?: boolean }): React.JSX.Element {
  const { signIn } = useSignIn();
  const { isLoaded, isSignedIn } = useUser();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const destination = completionPath(returnTo);

  async function continueWithGoogle(): Promise<void> {
    if (!isLoaded || !signIn || pending) return;
    setPending(true); setError('');
    try {
      const result = await signIn.sso({
        strategy: 'oauth_google',
        redirectUrl: destination,
        redirectCallbackUrl: `/auth/callback?returnTo=${encodeURIComponent(safeReturnPath(returnTo))}`,
      });
      if (result.error) setError(authFailureMessage(result.error, 'Google sign-in could not start. Please try again.'));
    } catch { setError('We could not reach Google sign-in. Check your connection and try again.'); }
    finally { setPending(false); }
  }

  return <div className="access-group"><section className="access-card access-entry" aria-labelledby="access-heading">
    <Link className="access-brand" href="/" aria-label="SubmitFarm home"><BrandMark size={26} /><span>Submit<span className="brand-accent">Farm</span></span></Link>
    <h1 id="access-heading">{createAccount ? 'Create your account' : 'Sign in'}</h1>
    <p className="access-description">Sign in to prepare your launch and connect with other makers.</p>
    {isLoaded && isSignedIn ? <Link className="access-google" href={destination}>Continue to your workspace <span aria-hidden="true">→</span></Link> :
      <button type="button" className="access-google" disabled={!isLoaded || pending} onClick={continueWithGoogle}>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"><path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.89-1.74 2.98-4.3 2.98-7.36Z"/><path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.42l-3.24-2.51c-.9.6-2.05.96-3.38.96-2.6 0-4.81-1.76-5.6-4.12H3.06v2.59A10 10 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.4 13.91a6 6 0 0 1 0-3.82V7.5H3.06a10 10 0 0 0 0 9l3.34-2.59Z"/><path fill="#EA4335" d="M12 5.97c1.47 0 2.79.5 3.82 1.5l2.87-2.86A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.94 5.5l3.34 2.59C7.19 7.73 9.4 5.97 12 5.97Z"/></svg>
        {pending ? 'Opening Google…' : !isLoaded ? 'Loading sign-in…' : 'Continue with Google'}
      </button>}
    <p className="access-error" role="alert">{error}</p>
    {!(isLoaded && isSignedIn) && <EmailAccess returnTo={returnTo} />}
    <div id="clerk-captcha" />
  </section><p className="access-legal access-legal-outside">New here? Signing in creates your free account. By continuing, you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.</p></div>;
}
