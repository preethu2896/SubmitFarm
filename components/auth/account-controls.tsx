'use client';

import { useClerk, useUser } from '@clerk/nextjs';
import Link from 'next/link';
import { useState } from 'react';

export function AccountControls({ mobile = false }: { mobile?: boolean }): React.JSX.Element {
  const { isLoaded, isSignedIn } = useUser();
  const { signOut } = useClerk();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  if (!isLoaded || !isSignedIn) {
    return (
      <Link className={mobile ? undefined : 'sign-in-link'} href="/signin">
        Sign in
      </Link>
    );
  }
  return (
    <span className={mobile ? 'account-controls account-controls-mobile' : 'account-controls'}>
      <Link className={mobile ? undefined : 'sign-in-link'} href="/dashboard">
        Dashboard
      </Link>
      <button
        type="button"
        className="quiet-link"
        disabled={pending}
        onClick={async () => {
          setPending(true);
          setError('');
          try {
            await signOut({ redirectUrl: '/' });
          } catch {
            setError('Could not sign out. Try again.');
            setPending(false);
          }
        }}
      >
        {pending ? 'Signing out…' : 'Sign out'}
      </button>
      {error && <span role="alert">{error}</span>}
    </span>
  );
}
