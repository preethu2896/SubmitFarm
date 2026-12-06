const allowedPaths = ['/dashboard', '/admin', '/submit', '/products', '/test-drive', '/submit-to-directories', '/mcp'];

/** Only internal resource routes; never trust Clerk redirect query parameters directly. */
export function safeReturnPath(value: unknown): string {
  if (typeof value !== 'string' || value.length > 2048 || !value.startsWith('/') ||
    value.startsWith('//') || /[\\\u0000-\u0020\u007f]/.test(value)) return '/dashboard';
  try {
    const url = new URL(value, 'https://return.invalid');
    const decoded = decodeURIComponent(url.pathname);
    if (url.origin !== 'https://return.invalid' || /[\\%\u0000-\u0020\u007f]/.test(decoded)) return '/dashboard';
    if (!allowedPaths.some(path => decoded === path || decoded.startsWith(`${path}/`))) return '/dashboard';
    return `${url.pathname}${url.search}${url.hash}`;
  } catch { return '/dashboard'; }
}

export function signInPath(returnTo: unknown): string {
  return `/signin?returnTo=${encodeURIComponent(safeReturnPath(returnTo))}`;
}

export function completionPath(returnTo: unknown): string {
  return `/auth/complete?returnTo=${encodeURIComponent(safeReturnPath(returnTo))}`;
}

export function isSameOriginMutation(request: Request): boolean {
  const origin = request.headers.get('origin');
  try { return !!origin && new URL(origin).origin === new URL(request.url).origin; }
  catch { return false; }
}
