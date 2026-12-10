import { expect, test, vi } from 'vitest';
import { authFailureMessage, beginEmailFlow, clerkErrorCode } from '@/lib/auth/email-flow';

test('authentication diagnostics expose provider codes without raw personal data', () => {
  expect(authFailureMessage({ errors: [{ code: 'captcha_invalid', message: 'private@example.com' }] }, 'Failed')).toContain('Reference: captcha_invalid');
  expect(authFailureMessage({ code: 'private@example.com' }, 'Failed')).toBe('Failed');
  expect(authFailureMessage({ message: 'secret request payload' }, 'Failed')).toBe('Failed');
});

test('existing account sends one sign-in email without creating a sign-up attempt', async () => {
  const createSignUp = vi.fn();
  const sendSignUp = vi.fn();
  expect(await beginEmailFlow({ signIn: async () => ({ error: null }), createSignUp, sendSignUp })).toEqual({ flow: 'sign-in', error: null });
  expect(createSignUp).not.toHaveBeenCalled();
  expect(sendSignUp).not.toHaveBeenCalled();
});
test('a missing identifier must create a sign-up attempt before sending verification', async () => {
  const order: string[] = [];
  expect(await beginEmailFlow({ signIn: async () => ({ error: { code: 'api_response_error', errors: [{ code: 'form_identifier_not_found' }] } }), createSignUp: async () => { order.push('create'); return { error: null }; }, sendSignUp: async () => { order.push('send'); return { error: null }; } })).toEqual({ flow: 'sign-up', error: null });
  expect(order).toEqual(['create', 'send']);
});
test('configuration or rate-limit failures cannot create accounts or pretend an email was sent', async () => {
  const createSignUp = vi.fn(); const sendSignUp = vi.fn();
  const error = { code: 'too_many_requests' };
  expect((await beginEmailFlow({ signIn: async () => ({ error }), createSignUp, sendSignUp })).error).toBe(error);
  expect(createSignUp).not.toHaveBeenCalled(); expect(sendSignUp).not.toHaveBeenCalled();
});
test('failed sign-up creation never sends its verification email', async () => {
  const sendSignUp = vi.fn(); const error = { code: 'captcha_invalid' };
  expect((await beginEmailFlow({ signIn: async () => ({ error: { code: 'form_identifier_not_found' } }), createSignUp: async () => ({ error }), sendSignUp })).error).toBe(error);
  expect(sendSignUp).not.toHaveBeenCalled(); expect(clerkErrorCode(null)).toBeNull();
});
