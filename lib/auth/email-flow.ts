export function clerkErrorCode(error: unknown): string | null {
  if (!error || typeof error !== 'object') return null;
  const code = 'code' in error && typeof error.code === 'string' ? error.code : null;
  if (code && code !== 'api_response_error') return code;
  if ('errors' in error && Array.isArray(error.errors)) return clerkErrorCode(error.errors[0]) ?? code;
  return code;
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

/** Provider codes only: never expose raw responses, identifiers or request payloads. */
export function authFailureMessage(error: unknown, fallback: string): string {
  const code = clerkErrorCode(error);
  if (!code || !/^[a-z][a-z0-9_]{1,79}$/.test(code)) return fallback;
  const messages: Record<string, string> = {
    too_many_requests: 'Too many attempts. Wait a moment before trying again.',
    captcha_invalid: 'Browser verification failed. Refresh and try again.',
    captcha_not_enabled: 'Browser verification is not configured. Please contact support.',
    form_param_value_invalid: 'This sign-in method is unavailable. Please try the other method.',
    strategy_for_user_invalid: 'This sign-in method is unavailable for your account.',
    session_exists: 'You already have a session. Refresh to continue.',
  };
  return `${messages[code] ?? fallback} (Reference: ${code})`;
}
