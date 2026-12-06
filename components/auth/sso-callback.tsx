'use client';

import { HandleSSOCallback } from '@clerk/nextjs';
import { useState } from 'react';
import Link from 'next/link';
import { completionPath, safeReturnPath } from '@/lib/auth/navigation';

export function SsoCallback({ returnTo }: { returnTo: string }): React.JSX.Element {
  const [needsTask, setNeedsTask] = useState(false);
  const next = encodeURIComponent(safeReturnPath(returnTo));
  return <section className="access-card"><h1>Finishing sign-in</h1><p className="access-description" role="status">{needsTask ? 'Your account needs an additional verification step.' : 'Connecting your SubmitFarm account…'}</p>
    <HandleSSOCallback
      navigateToApp={({ session, decorateUrl }) => {
        if (session?.currentTask) { setNeedsTask(true); return; }
        window.location.assign(decorateUrl(completionPath(returnTo)));
      }}
      navigateToSignIn={() => window.location.assign(`/signin/verify?returnTo=${next}`)}
      navigateToSignUp={() => window.location.assign(`/signup/verify?returnTo=${next}`)}
    />
    {needsTask && <Link className="access-google" href={`/signin/verify?returnTo=${next}`}>Continue verification</Link>}
    <Link className="access-back" href={`/signin?returnTo=${next}`}>Back to sign in</Link>
  </section>;
}
