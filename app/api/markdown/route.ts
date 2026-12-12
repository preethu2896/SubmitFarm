import type { NextRequest } from 'next/server';
import { parseFilters } from '@/lib/catalog';
import { markdownFor } from '@/lib/markdown';
import { getCurrentLaunchBoard, getGenuineHomepageCatalog } from '@/lib/products/public-catalog';
import { absoluteUrl } from '@/lib/site';
import { currentLaunchWeekStart, formatLaunchWeek } from '@/lib/launch-week-preview';
import { readAllTimeLaunchVotes, readArchivedLaunchWeek, readClosedLaunchWeeks, readPreviousWeekLeaders } from '@/lib/products/weekly-votes';

function markdownLinkLabel(value: string): string {
  return value.replace(/[\\\[\]<>*_]/g, '\\$&').replace(/[\r\n]/g, ' ');
}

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
      const title = markdownLinkLabel(row.name);
      return `${row.rank_order}. [${title}](/products/${row.slug}) · ${row.vote_count} ${row.vote_count === 1 ? 'vote' : 'votes'}`;
    }).join('\n')
    : 'No public results for this week.');
}

export async function GET(request: NextRequest): Promise<Response> {
  const path = request.headers.get('x-submitfarm-markdown-path') || request.nextUrl.searchParams.get('path') || '/';
  const params = Object.fromEntries(request.nextUrl.searchParams);
  const needsProducts = /^(?:\/|\/(?:products|categories|c|tags)(?:\/[^/]+)?|\/(?:recent|top|today|compare))$/.test(path);
  const filters = parseFilters(path === '/compare' ? {} : { ...params, ...(path === '/recent' ? { sort: 'newest' } : path === '/top' ? { sort: 'most-tested' } : {}) });
  if (path === '/compare') {
    if (request.nextUrl.searchParams.getAll('a').length > 1) delete params.a;
    if (request.nextUrl.searchParams.getAll('b').length > 1) delete params.b;
  }
  const previousWeek = path === '/' ? readPreviousWeekLeaders() : undefined;
  const allTime = path === '/' && params.view === 'all' && request.nextUrl.searchParams.getAll('view').length === 1;
  const allTimeResults = allTime ? readAllTimeLaunchVotes(currentLaunchWeekStart()) : undefined;
  const homepageData = allTime ? undefined : path === '/' || path === '/today'
    ? await getCurrentLaunchBoard()
    : needsProducts
      ? await getGenuineHomepageCatalog(filters, /^\/products\/[^/]+$/.test(path) ? path.split('/')[2] : undefined)
      : undefined;
  let body = allTimeResults ? await allTimeMarkdown(allTimeResults) : path === '/weeks' || path.startsWith('/weeks/')
    ? await archiveMarkdown(path)
    : markdownFor(path, params, homepageData);
  if (body === null) {
    return new Response('# Not found\n\nNo public Markdown page exists at this path.\n', {
      status: 404,
      headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'X-Robots-Tag': 'noindex' },
    });
  }
  if (previousWeek) {
    const { week, leaders } = await previousWeek;
    if (leaders.length) {
      const rows = leaders.map(row => `${row.rank_order}. [${markdownLinkLabel(row.name)}](/products/${row.slug})`);
      body += `\n\n## Last week’s top launches\n\n${rows.join('\n')}\n\n[Full results](/weeks/${week})\n`;
    }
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

async function allTimeMarkdown(results: ReturnType<typeof readAllTimeLaunchVotes>): Promise<string> {
  const rows = await results;
  const rankings = rows?.map(row => `${row.rank_order}. [${markdownLinkLabel(row.name)}](/products/${row.slug}) · ${row.vote_count} ${row.vote_count === 1 ? 'vote' : 'votes'}`).join('\n');
  return `# All-time launch rankings\n\nRanked by votes from this week and completed launch weeks.\n\n${rankings || (rows ? 'No ranked launches yet.' : 'All-time rankings are currently unavailable.')}\n\n[This week’s launches](/) · [Browse all products](/products)\n`;
}
