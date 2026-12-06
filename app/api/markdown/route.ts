import type { NextRequest } from 'next/server';
import { markdownFor } from '@/lib/markdown';
import { absoluteUrl } from '@/lib/site';

export function GET(request: NextRequest): Response {
  const path = request.headers.get('x-submitfarm-markdown-path') || request.nextUrl.searchParams.get('path') || '/';
  const body = markdownFor(path, Object.fromEntries(request.nextUrl.searchParams));
  if (body === null) return new Response('# Not found\n\nNo public Markdown page exists at this path.\n', { status: 404, headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'X-Robots-Tag': 'noindex' } });
  return new Response(body, { headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Cache-Control': 'public, max-age=0, must-revalidate', Vary: 'Accept', Link: `<${absoluteUrl(path)}>; rel="canonical"`, 'X-Robots-Tag': 'noindex' } });
}
