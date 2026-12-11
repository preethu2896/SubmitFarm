import type { NextRequest } from 'next/server';
import { parseFilters } from '@/lib/catalog';
import { markdownFor } from '@/lib/markdown';
import { getCurrentLaunchBoard, getGenuineHomepageCatalog } from '@/lib/products/public-catalog';
import { absoluteUrl } from '@/lib/site';
import { formatLaunchWeek } from '@/lib/launch-week-preview';
import { readArchivedLaunchWeek, readClosedLaunchWeeks } from '@/lib/products/weekly-votes';

async function archiveMarkdown(path: string): Promise<string | null> {
  if (path === '/weeks') {
    const weeks = await readClosedLaunchWeeks();
    return '# Launch archives\n\n' + (weeks?.length
      ? weeks.map(week => `- [${formatLaunchWeek(week)}](/weeks/${week})`).join('\n')
      : weeks ? 'No launch weeks have closed yet.' : 'Launch archives are currently unavailable.');
  }
  const week = path.slice('/weeks/'.length);
  const results = await readArchivedLaunchWeek(week);
  if (!results) return null;
  return `# ${formatLaunchWeek(week)}\n\nVoting closed.\n\n` + (results.length
    ? results.map(row => {
      const title = row.name.replace(/[\\\[\]<>*_]/g, '\\$&').replace(/[\r\n]/g, ' ');
      return `${row.rank_order}. [${title}](/products/${row.slug}) · ${row.vote_count} ${row.vote_count === 1 ? 'vote' : 'votes'}`;
    }).join('\n')
    : 'No public results for this week.');
}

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
  const body = path === '/weeks' || path.startsWith('/weeks/')
    ? await archiveMarkdown(path)
    : markdownFor(path, params, homepageData);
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
