'use client';

import { useClerk, useUser } from '@clerk/nextjs';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BEFORE_SIGN_OUT, wizardSignInPath } from '@/lib/auth/wizard-session';
import { useState } from 'react';
import { LayoutDashboard, LogIn, LogOut, Mail, User, UserPlus } from 'lucide-react';

export type AccountControlsVariant = 'desktop' | 'mobile-bar' | 'mobile-drawer';

export function AccountControls({
  mobile = false,
  variant,
  onNavigate,
}: {
  mobile?: boolean;
  variant?: AccountControlsVariant;
  onNavigate?: () => void;
}): React.JSX.Element {
  const { isLoaded, isSignedIn } = useUser();
  const { signOut } = useClerk();
  const pathname = usePathname() ?? '';
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  const mode: AccountControlsVariant = variant ?? (mobile ? 'mobile-drawer' : 'desktop');

  async function handleSignOut(): Promise<void> {
    if (!window.dispatchEvent(new Event(BEFORE_SIGN_OUT, { cancelable: true }))) return;
    setPending(true);
    setError('');
    try {
      await signOut({ redirectUrl: '/' });
    } catch {
      setError('Could not sign out. Try again.');
      setPending(false);
    }
  }

  function handleSignIn(event: React.MouseEvent<HTMLAnchorElement>): void {
    onNavigate?.();
    if (pathname !== '/submit' || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.location.assign(wizardSignInPath(localStorage, sessionStorage, '/submit'));
  }

  if (!isLoaded || !isSignedIn) {
    if (mode === 'mobile-bar') {
      return (
        <Link
          className={`mobile-bar-signin ${pathname === '/signin' ? 'is-active' : ''}`}
          href={pathname === '/submit' ? '/signin?returnTo=%2Fsubmit' : '/signin'}
          onClick={handleSignIn}
          aria-current={pathname === '/signin' ? 'page' : undefined}
        >
          Sign in
        </Link>
      );
    }
    if (mode === 'mobile-drawer') {
      return (
        <>
          <Link
            className={`mobile-drawer-link ${pathname === '/signin' ? 'is-active' : ''}`}
            href={pathname === '/submit' ? '/signin?returnTo=%2Fsubmit' : '/signin'}
            aria-current={pathname === '/signin' ? 'page' : undefined}
            onClick={handleSignIn}
          >
            <LogIn size={16} aria-hidden="true" /> Sign in
          </Link>
          <Link
            className={`mobile-drawer-link ${pathname === '/signup' ? 'is-active' : ''}`}
            href="/signup"
            aria-current={pathname === '/signup' ? 'page' : undefined}
            onClick={onNavigate}
          >
            <UserPlus size={16} aria-hidden="true" /> Create account
          </Link>
        </>
      );
    }
    return (
      <Link
        className={`sign-in-link ${pathname === '/signin' ? 'is-active' : ''}`}
        href={pathname === '/submit' ? '/signin?returnTo=%2Fsubmit' : '/signin'}
        onClick={handleSignIn}
        aria-current={pathname === '/signin' ? 'page' : undefined}
      >
        Sign in
      </Link>
    );
  }

  if (mode === 'mobile-bar') {
    return (
      <Link
        className={`mobile-bar-signin ${pathname.startsWith('/dashboard') ? 'is-active' : ''}`}
        href="/dashboard"
        aria-current={pathname === '/dashboard' ? 'page' : undefined}
      >
        Dashboard
      </Link>
    );
  }

  if (mode === 'mobile-drawer') {
    return (
      <div className="account-controls-mobile">
        <Link
          className={`mobile-drawer-link ${pathname === '/dashboard' ? 'is-active' : ''}`}
          href="/dashboard"
          aria-current={pathname === '/dashboard' ? 'page' : undefined}
          onClick={onNavigate}
        >
          <LayoutDashboard size={16} aria-hidden="true" /> Dashboard
        </Link>
        <Link
          className={`mobile-drawer-link ${pathname === '/dashboard/profile' ? 'is-active' : ''}`}
          href="/dashboard/profile"
          aria-current={pathname === '/dashboard/profile' ? 'page' : undefined}
          onClick={onNavigate}
        >
          <User size={16} aria-hidden="true" /> Maker profile
        </Link>
        <Link
          className={`mobile-drawer-link ${pathname === '/dashboard/inbox' ? 'is-active' : ''}`}
          href="/dashboard/inbox"
          aria-current={pathname === '/dashboard/inbox' ? 'page' : undefined}
          onClick={onNavigate}
        >
          <Mail size={16} aria-hidden="true" /> Inbox
        </Link>
        <button
          type="button"
          className="mobile-drawer-signout"
          disabled={pending}
          onClick={handleSignOut}
        >
          <LogOut size={16} aria-hidden="true" /> {pending ? 'Signing out…' : 'Sign out'}
        </button>
        {error && <span role="alert">{error}</span>}
      </div>
    );
  }

  return (
    <span className="account-controls">
      <Link
        className={`sign-in-link ${pathname.startsWith('/dashboard') ? 'is-active' : ''}`}
        href="/dashboard"
        aria-current={pathname === '/dashboard' ? 'page' : undefined}
      >
        Dashboard
      </Link>
      <button type="button" className="quiet-link" disabled={pending} onClick={handleSignOut}>
        {pending ? 'Signing out…' : 'Sign out'}
      </button>
      {error && <span role="alert">{error}</span>}
    </span>
  );
}
