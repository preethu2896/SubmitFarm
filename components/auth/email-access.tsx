'use client';

import { useSignIn, useSignUp, useUser } from '@clerk/nextjs';
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { beginEmailFlow, authFailureMessage } from '@/lib/auth/email-flow';
import { completionPath, safeReturnPath } from '@/lib/auth/navigation';

export function EmailAccess({ returnTo }: { returnTo: string }): React.JSX.Element {
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const { isLoaded } = useUser();
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState('');
  const [flow, setFlow] = useState<'sign-in' | 'sign-up'>('sign-in');
  const [remaining, setRemaining] = useState(0);
  const [error, setError] = useState('');
  const [needsAccountSetup, setNeedsAccountSetup] = useState(false);
  const generation = useRef(0);
  const busy = useRef(false);
  useEffect(() => () => { generation.current += 1; }, []);
  useEffect(() => {
    if (!remaining) return;
    const timer = setTimeout(() => setRemaining(value => Math.max(0, value - 1)), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!isLoaded || !signIn || !signUp || busy.current || remaining) return;
    busy.current = true;
    const attempt = ++generation.current;
    setSending(true); setError('');
    try {
      const result = sent
        ? { flow, error: (flow === 'sign-in' ? await signIn.emailCode.sendCode() : await signUp.verifications.sendEmailCode()).error }
        : await beginEmailFlow({
            signIn: async () => {
              const created = await signIn.create({ identifier: email.trim() });
              return created.error ? created : signIn.emailCode.sendCode();
            },
            createSignUp: () => signUp.create({ emailAddress: email.trim() }),
            sendSignUp: () => signUp.verifications.sendEmailCode(),
          });
      if (attempt !== generation.current) return;
      if (result.error) {
        setError(authFailureMessage(result.error, 'We could not send a code. Please try again shortly.'));
        return;
      }
      setFlow(result.flow); setSent(true); setCode(''); setRemaining(30);
    } catch { if (attempt === generation.current) setError('Connection interrupted. Please try again shortly.'); }
    finally { if (attempt === generation.current) { setSending(false); busy.current = false; } }
  }

  async function verify(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (busy.current || !/^[0-9]{6}$/.test(code)) return;
    busy.current = true; setSending(true); setError('');
    try {
      const result = flow === 'sign-in' ? await signIn.emailCode.verifyCode({ code }) : await signUp.verifications.verifyEmailCode({ code });
      if (result.error) { setError('That code is invalid or expired. Try again or request a new code.'); return; }
      const resource = flow === 'sign-in' ? signIn : signUp;
      if (resource.status !== 'complete') {
        setNeedsAccountSetup(true);
        setError('Your code was accepted. Finish the remaining account setup to continue.');
        return;
      }
      const finalized = await resource.finalize({ navigate: ({ session, decorateUrl }) => {
        if (session?.currentTask) { setError('Your account requires an additional security step.'); return; }
        window.location.assign(decorateUrl(completionPath(safeReturnPath(returnTo))));
      } });
      if (finalized.error) setError('Could not finish sign-in. Please try again.');
    } catch { setError('Connection interrupted. Please try again.'); }
    finally { busy.current = false; setSending(false); }
  }

  return <>
    <div className="access-divider"><span>or use email</span></div>
    {sent && <form method="post" className="access-email" onSubmit={verify}><label htmlFor="email-code">Verification code</label><input id="email-code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" required value={code} onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} /><button disabled={sending || code.length !== 6}>Verify and sign in</button></form>}
    <form method="post" className={`access-email${sent ? ' access-resend' : ''}`} onSubmit={submit}>
      {!sent && <>
      <label htmlFor="access-email">Email</label>
      <input id="access-email" name="email" type="email" autoComplete="email" inputMode="email" autoCapitalize="none" required maxLength={254} placeholder="you@company.com" value={email} onChange={event => setEmail(event.target.value)} disabled={!isLoaded || sending || remaining > 0} aria-describedby="email-delivery-status email-access-error" />
      </>}
      <button type="submit" disabled={!isLoaded || sending || remaining > 0}>{sending ? 'Sending your code…' : remaining ? `Send again in ${remaining}s` : sent ? 'Send a new code' : 'Email me a code'}</button>
    </form>
    {sent && <button type="button" className="quiet-link" disabled={sending} onClick={() => {
      setSent(false); setCode(''); setRemaining(0); setError(''); setNeedsAccountSetup(false);
    }}>Use a different email</button>}
    {needsAccountSetup && <Link className="access-back"
      href={`/${flow === 'sign-up' ? 'signup' : 'signin'}/verify?returnTo=${encodeURIComponent(safeReturnPath(returnTo))}`}>
      Finish account setup
    </Link>}
    <p id="email-delivery-status" className="access-email-status" role="status">{sent ? 'Enter the six-digit code from your inbox. Check spam too.' : ''}</p>
    <p id="email-access-error" className="access-error" role="alert">{error}</p>
  </>;
}
