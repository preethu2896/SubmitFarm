'use client';

import { useClerk, useSignIn, useSignUp, useUser } from '@clerk/nextjs';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { completionPath, safeReturnPath, signInPath } from '@/lib/auth/navigation';
import type { EmailFlow } from '@/lib/auth/email-flow';
import { BrandMark } from '@/components/ui/logo';

export function EmailVerification({ flow, returnTo }: { flow: EmailFlow; returnTo: string }): React.JSX.Element {
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const { isLoaded, isSignedIn } = useUser();
  const clerk = useClerk();
  const started = useRef(false);
  const [error, setError] = useState('');
  const verification = flow === 'sign-in' ? signIn.emailLink.verification : signUp.verifications.emailLinkVerification;
  const status = verification?.status;
  const target = safeReturnPath(returnTo);
  useEffect(() => {
    if (!isLoaded || started.current) return;
    if (isSignedIn) { started.current = true; window.location.assign(completionPath(target)); return; }
    if (!verification) {
      started.current = true;
      // Let Clerk consume its redirect result; never infer verification from URL flags.
      void clerk.handleEmailLinkVerification({
        redirectUrl: signInPath(target),
        redirectUrlComplete: completionPath(target),
        onVerifiedOnOtherDevice: () => setError('Return to the browser where you requested the link to finish signing in.'),
      }).catch(() => setError('This link could not be completed. Open the newest email in the same browser where you requested it, or request a fresh link.'));
      return;
    }
    if (status !== 'verified') return;
    const resource = flow === 'sign-in' ? signIn : signUp;
    if (resource.status !== 'complete') return;
    started.current = true;
    void resource.finalize({ navigate: ({ session, decorateUrl }) => {
      window.location.assign(session?.currentTask ? `/signin/verify?returnTo=${encodeURIComponent(target)}` : decorateUrl(completionPath(target)));
    } }).then(result => { if (result.error) setError('Your email is verified. Return to the tab where you requested the link to finish signing in.'); }).catch(() => setError('We could not finish sign-in. Request a fresh link.'));
  }, [clerk, flow, isLoaded, isSignedIn, signIn, signUp, status, target, verification]);

  const message = error || (status === 'expired' ? 'This link has expired. Request a new one.' : status === 'client_mismatch' ? 'Open this link in the same browser and device where you requested it.' : status === 'failed' ? 'This link is invalid or has already been used. Request a new one.' : status === 'verified' ? 'Email verified. Finishing sign-in, or return to the tab where you requested the link.' : 'Checking your email link…');
  return <section className="access-card"><Link className="access-brand" href="/"><BrandMark size={26} /><span>Submit<span className="brand-accent">Farm</span></span></Link><h1>Verify your email</h1><p className="access-description" role="status">{message}</p><Link className="access-google" href={signInPath(target)}>Back to sign in</Link></section>;
}
