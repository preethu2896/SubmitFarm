'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { safeReturnPath } from '@/lib/auth/navigation';

export function AccountSetup({ returnTo }: { returnTo: string }): React.JSX.Element {
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(false);
  useEffect(() => setReady(true), []);
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!ready || pending) return;
    setPending(true); setError('');
    const form = new FormData(event.currentTarget);
    try {
      const result = await fetch('/api/account/bootstrap', {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ displayName: form.get('displayName'), handle: form.get('handle') }),
      });
      const body: unknown = await result.json();
      const code = body && typeof body === 'object' && 'error' in body ? body.error : null;
      if (!result.ok) {
        setError(code === 'HANDLE_UNAVAILABLE' ? 'That handle is taken. Choose another.' :
          code === 'INVALID_PROFILE' ? 'Check your name and handle, then try again.' :
          code === 'SIGN_IN_REQUIRED' ? 'Your session ended. Sign in again to continue.' :
          code === 'ACCOUNT_DISABLED' ? 'This account is unavailable. Contact support.' :
          'We could not connect your account. Your local draft is unchanged. Try again shortly.');
        return;
      }
      window.location.assign(safeReturnPath(returnTo));
    } catch { setError('Connection interrupted. Try again; account setup will not create duplicates.'); }
    finally { setPending(false); }
  }
  return <form method="post" onSubmit={submit} className="account-setup-form">
    <p>Choose the name and handle you want shown on your maker profile. Public maker pages are not available yet. Your email and sign-in identity stay private.</p>
    <label htmlFor="profile-display-name">Public display name</label>
    <input id="profile-display-name" name="displayName" autoComplete="nickname" disabled={!ready} required maxLength={80} />
    <label htmlFor="profile-handle">Public handle</label>
    <input id="profile-handle" name="handle" autoComplete="username" autoCapitalize="none" spellCheck={false} disabled={!ready} required minLength={3} maxLength={32} pattern="[a-z0-9][a-z0-9-]{1,30}[a-z0-9]" aria-describedby="handle-help" />
    <small id="handle-help">3–32 lowercase letters, numbers or hyphens. Start and end with a letter or number.</small>
    <p role="alert">{error}</p>
    <button className="button" type="submit" disabled={!ready || pending}>{pending ? 'Connecting your account…' : 'Create my maker profile'}</button>
  </form>;
}
