import { describe, expect, test } from 'vitest';
import { authConfiguration, supabasePublicConfiguration } from '@/lib/auth/config';
import { safeReturnPath, isSameOriginMutation } from '@/lib/auth/navigation';
import { boundedBody, BodyTooLarge } from '@/lib/auth/request-body';
import { markdownFor } from '@/lib/markdown';

describe('account configuration and request boundaries', () => {
  test('absent configuration previews, partial/mismatched configuration fails closed', () => {
    expect(authConfiguration({})).toBe('preview');
    expect(authConfiguration({ CLERK_SECRET_KEY: 'sk_test_fixture' })).toBe('invalid');
    expect(authConfiguration({ NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: 'pk_test_fixture', CLERK_SECRET_KEY: 'sk_live_fixture' })).toBe('invalid');
    expect(authConfiguration({ NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: 'pk_test_fixture', CLERK_SECRET_KEY: 'sk_test_fixture' })).toBe('ready');
  });
  test('public database configuration rejects elevated keys and credential URLs', () => {
    expect(supabasePublicConfiguration({ NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co', NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_fixture' })).toBeNull();
    expect(supabasePublicConfiguration({ NEXT_PUBLIC_SUPABASE_URL: 'https://user:password@example.supabase.co', NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_fixture' })).toBeNull();
  });
  test('return paths cannot escape to another origin or auth loop', () => {
    for (const path of ['https://evil.invalid', '//evil.invalid', '/\\evil.invalid', '/signin', '/auth/complete', '/dashboard/%0aevil', '/dashboard/%255cevil', '/dashboard/../../signin']) expect(safeReturnPath(path)).toBe('/dashboard');
    expect(safeReturnPath('/products/example?view=details')).toBe('/products/example?view=details');
  });
  test('mutations require an exact same origin', () => {
    expect(isSameOriginMutation(new Request('https://submitfarm.com/api/account', { headers: { origin: 'https://evil.invalid' } }))).toBe(false);
    expect(isSameOriginMutation(new Request('https://submitfarm.com/api/account'))).toBe(false);
    expect(isSameOriginMutation(new Request('https://submitfarm.com/api/account', { headers: { origin: 'https://submitfarm.com' } }))).toBe(true);
  });
  test('body limit counts bytes and rejects chunked oversized requests', async () => {
    await expect(boundedBody(new Request('https://example.com', { method: 'POST', body: 'éé' }), 3)).rejects.toBeInstanceOf(BodyTooLarge);
    expect(await boundedBody(new Request('https://example.com', { method: 'POST', body: '{"ok":true}' }), 32)).toBe('{"ok":true}');
  });
  test('private account pages have no Markdown while both auth entry pages do', () => {
    expect(markdownFor('/dashboard/profile')).toBeNull();
    expect(markdownFor('/auth/complete')).toBeNull();
    expect(markdownFor('/signup')).toContain('account access');
    expect(markdownFor('/signin')).toContain('account access');
  });
});
