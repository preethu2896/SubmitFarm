import type { NextRequest } from 'next/server';
import { parseFilters } from '@/lib/catalog';
import { markdownFor } from '@/lib/markdown';
import { getCurrentLaunchBoard, getGenuineHomepageCatalog } from '@/lib/products/public-catalog';
import { absoluteUrl } from '@/lib/site';

export async function GET(request: NextRequest): Promise<Response> {
  const path = request.headers.get('x-submitfarm-markdown-path') || request.nextUrl.searchParams.get('path') || '/';
  const params = Object.fromEntries(request.nextUrl.searchParams);
  const needsProducts = /^(?:\/|\/(?:products|categories|c|tags)(?:\/[^/]+)?|\/(?:recent|top|today))$/.test(path);
  const filters = parseFilters({ ...params, ...(path === '/recent' ? { sort: 'newest' } : path === '/top' ? { sort: 'most-tested' } : {}) });
  const homepageData = path === '/' || path === '/today'
    ? await getCurrentLaunchBoard()
    : needsProducts
      ? await getGenuineHomepageCatalog(filters, /^\/products\/[^/]+$/.test(path) ? path.split('/')[2] : undefined)
      : undefined;
  const body = markdownFor(path, params, homepageData);
  if (body === null) {
    return new Response('# Not found\n\nNo public Markdown page exists at this path.\n', {
      status: 404,
      headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'X-Robots-Tag': 'noindex' },
    });
  }
  return new Response(body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
      Vary: 'Accept',
      Link: `<${absoluteUrl(path)}>; rel="canonical"`,
      'X-Robots-Tag': 'noindex',
    },
  });
}
