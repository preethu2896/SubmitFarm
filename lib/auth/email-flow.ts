export function clerkErrorCode(error: unknown): string | null {
  if (!error || typeof error !== 'object') return null;
  if ('code' in error && typeof error.code === 'string') return error.code;
  if ('errors' in error && Array.isArray(error.errors)) return clerkErrorCode(error.errors[0]);
  return null;
}

type Attempt = { error: unknown };
export type EmailFlow = 'sign-in' | 'sign-up';
interface EmailActions {
  signIn: () => Promise<Attempt>;
  createSignUp: () => Promise<Attempt>;
  sendSignUp: () => Promise<Attempt>;
}

/** Only an unknown identifier permits sign-up; config/rate/network errors never do. */
export async function beginEmailFlow(actions: EmailActions): Promise<{ flow: EmailFlow; error: unknown }> {
  const result = await actions.signIn();
  if (!result.error) return { flow: 'sign-in', error: null };
  if (clerkErrorCode(result.error) !== 'form_identifier_not_found') return { flow: 'sign-in', error: result.error };
  const created = await actions.createSignUp();
  if (created.error) return { flow: 'sign-up', error: created.error };
  const sent = await actions.sendSignUp();
  return { flow: 'sign-up', error: sent.error };
}

export function emailVerificationPath(flow: EmailFlow, returnTo: string): string {
  return `/auth/email-verify?flow=${flow}&returnTo=${encodeURIComponent(returnTo)}`;
}
