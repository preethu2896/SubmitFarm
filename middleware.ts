import { clerkMiddleware } from '@clerk/nextjs/server';
import { NextResponse, type NextRequest, type NextFetchEvent, type NextMiddleware } from 'next/server';
import { authConfiguration, authorizedParties } from '@/lib/auth/config';
import { markdownTarget } from '@/lib/markdown-routing';

function routeRequest(request: NextRequest): NextResponse {
  const path = request.nextUrl.pathname;
  const target = markdownTarget(path, request.headers.get('accept'));
  if (target === null) {
    const response = NextResponse.next();
    response.headers.append('Vary', 'Accept');
    if (
      path.startsWith('/dashboard') ||
      path.startsWith('/admin') ||
      path.startsWith('/auth/') ||
      path === '/submit-to-directories/match' ||
      path.startsWith('/api/account') ||
      path.startsWith('/api/admin') ||
      path.startsWith('/api/reports') ||
      path.startsWith('/api/test-drive')
    ) {
      response.headers.set('Cache-Control', 'private, no-store');
      response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    }
    return response;
  }
  const url = request.nextUrl.clone();
  url.pathname = '/api/markdown';
  url.searchParams.set('path', target);
  const headers = new Headers(request.headers);
  headers.set('x-submitfarm-markdown-path', target);
  return NextResponse.rewrite(url, { request: { headers } });
}

export function middleware(request: NextRequest, event: NextFetchEvent): ReturnType<NextMiddleware> {
  // Public Markdown, including private-path 404s, must never include Clerk session data.
  if (markdownTarget(request.nextUrl.pathname, request.headers.get('accept')) !== null ||
    request.nextUrl.pathname === '/api/markdown' || request.nextUrl.pathname === '/api/webhooks/clerk' ||
    authConfiguration() !== 'ready') return routeRequest(request);
  return clerkMiddleware((_auth, req) => routeRequest(req), {
    authorizedParties: authorizedParties(),
  })(request, event);
}
export const config = { matcher: ['/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|zip|webmanifest)).*)', '/api/(.*)'] };
