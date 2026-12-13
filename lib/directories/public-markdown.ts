import {
  directoryEvidence, directoryRatingDate, getDirectoryRatings, getPublicDirectory,
  isTestedDirectory, searchPublicDirectories, workflowLabel,
} from './public-catalog';
import { getPublicGuide } from './public-guides';

function escape(value: string): string {
  return value.replace(/[\\`*_\[\]<>|]/g, '\\$&');
}

function markdownUrl(url: string): string {
  return `<${url.replace(/[<>]/g, character => encodeURIComponent(character))}>`;
}

const attribution = '[Domain Rating by Ahrefs](https://ahrefs.com/)';

export function directoryMarkdown(slug: string | undefined, params: Record<string, string | undefined>): string | null {
  if (!slug) {
    const results = searchPublicDirectories(params);
    const rows = results.entries.map(directory => {
      const [dr3, dr4] = getDirectoryRatings(directory);
      const guide = getPublicGuide(directory.id) ? ` · [Guide](/directories/${directory.id}#submission-guide)` : '';
      const tags = directory.categories.length ? directory.categories.join(', ') : 'Category unknown';
      const workflow = isTestedDirectory(directory) ? 'Tested SubmitFarm MCP' : workflowLabel(directory);
      return `- [${escape(directory.name)}](/directories/${directory.id}) · ${escape(tags)} · ${directory.packs} · ${workflow} · DR3 ${dr3 ?? 'Unknown'}, DR4 ${dr4 ?? 'Unknown'} · ${attribution}${guide}`;
    });
    const previous = results.page > 1 ? `[Previous page](${results.pageLink(results.page - 1)}) · ` : '';
    const next = results.page < results.pageCount ? ` · [Next page](${results.pageLink(results.page + 1)})` : '';
    return [
      '# Product launch directories', '',
      `${results.count} ${results.count === 1 ? 'directory' : 'directories'}`, '',
      rows.join('\n') || 'No matching directories.', '',
      `${previous}Page ${results.page} of ${results.pageCount}${next}`, '',
      '[Prepare submissions](/submit-to-directories) · [Directory MCP](/mcp)', '',
    ].join('\n');
  }
  const directory = getPublicDirectory(slug);
  if (!directory) return null;
  const [dr3, dr4] = getDirectoryRatings(directory);
  const guide = getPublicGuide(directory.id);
  const values = [
    ['Accepted products', directory.accepts],
    ['Free submission', directory.free],
    ['Paid options', directory.paid],
    ['Backlink attributes', directory.backlink],
    ['Submission path', directory.method ?? (directory.workflow === 'unknown' ? undefined : workflowLabel(directory))],
    ['Sign-in', directory.auth],
    ['Website badge', directory.badge],
    ['Verification', directory.verification],
    ['Approval', directory.approval],
    ['Automation permission', directory.permission],
  ];
  return [
    `# ${escape(directory.name)}`, '',
    `[Official website](${markdownUrl(directory.website)})`,
    directory.submission
      ? `[Official submission entry](${markdownUrl(directory.submission)})`
      : 'Official submission entry unknown.',
    '', `DR3 ${dr3 ?? 'Unknown'} · DR4 ${dr4 ?? 'Unknown'} · ${attribution}`,
    ...(directoryRatingDate && (dr3 !== null || dr4 !== null) ? [`Retrieved ${directoryRatingDate}.`] : []),
    '', `**SubmitFarm support** · ${isTestedDirectory(directory) ? 'Tested SubmitFarm MCP' : 'Researched'}`,
    `${directoryEvidence[directory.evidence]} · Sources checked ${directory.checked}.`, '',
    ...values.map(([label, value]) => `- **${label}** · ${escape(value ?? 'Unknown')}`), '',
    ...(guide ? ['## Submission guide', '', `Version ${guide.version}`, '', ...guide.steps.map((step, index) => `${index + 1}. ${escape(step)}`), ''] : []),
    '## Supporting sources', '',
    ...directory.sources.map(source => `- [${new URL(source).hostname}](${markdownUrl(source)})`), '',
  ].join('\n');
}
