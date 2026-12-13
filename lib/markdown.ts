import { directoryOffers } from '@/lib/offers';
import { authConfiguration } from '@/lib/auth/config';
import { referenceMarkdown } from '@/lib/reference-markdown';
import { contentPages } from '@/lib/content';
import { categories, getCategory, type PopulatedCategory } from '@/lib/catalog';
import { comparisonRows, findComparison } from '@/lib/product-comparison';
import { directoryPreview } from '@/lib/directories/catalog';
import { currentLaunchWeekStart, formatLaunchWeek } from '@/lib/launch-week-preview';
import { boardVotingWindow, votingWeekLabel } from '@/lib/board-voting-window';
import { homepageIntro } from '@/lib/site';
import type { Product } from '@/types/product';

export interface HomepageMarkdownData {
  products: readonly Product[];
  populatedCategories: readonly PopulatedCategory[];
}

function escape(value: string): string { return value.replace(/[\\`*_{}\[\]<>|]/g, '\\$&'); }
function productLine(p: Product): string {
  const countLabel = p.weekly_vote_count === undefined
    ? `${p.completed_test_count}${p.is_sample ? ' sample' : ''} completed tests`
    : `${p.weekly_vote_count} weekly ${p.weekly_vote_count === 1 ? 'vote' : 'votes'}`;
  return `- [${escape(p.name)}](/products/${p.slug}): ${escape(p.tagline)} | ${p.pricing} | ${countLabel}`;
}
export function markdownFor(
  path: string,
  params: Record<string, string | undefined> = {},
  homepageData: HomepageMarkdownData = { products: [], populatedCategories: [] },
): string | null {
  if(path.startsWith('/c/')) path='/categories/'+(path.slice(3)==='ai'?'artificial-intelligence':path.slice(3));
  const reference = referenceMarkdown(path, homepageData.products); if (reference) return reference;
  if(path === '/login') path='/signin';
  const aliases: Record<string, string> = { '/directory-service': '/submit-to-directories', '/resources/submission-guide': '/directory-submission', '/refunds': '/refund-policy' };
  if (aliases[path]) return markdownFor(aliases[path], params, homepageData);
  const preview = '> Premium checkout is not available yet.\n\n';
  const genuine = homepageData.products.filter(p => !p.is_sample);
  const filtered = genuine.filter(p => (!params.q || `${p.name} ${p.tagline}`.toLowerCase().includes(params.q.toLowerCase())) && (!params.category || p.categories.includes(params.category)) && (!params.pricing || p.pricing === params.pricing));
  if (path === '/compare') {
    const comparison = findComparison(genuine, params.a, params.b);
    if (!comparison) {
      const message = genuine.length < 2 ? 'Two published products are needed.' : 'Choose two different published products.';
      return `# Compare products\n\n${message}\n\n[Browse products](/products)\n`;
    }
    const { left, right } = comparison;
    const cell = (value: string) => escape(value.replace(/[\r\n]+/g, ' '));
    const rows = comparisonRows(left, right).map(row => `| ${row.label} | ${cell(row.left)} | ${cell(row.right)} |`);
    return `# ${cell(left.name)} vs ${cell(right.name)}\n\n`
      + `| Detail | [${cell(left.name)}](/products/${left.slug}) | [${cell(right.name)}](/products/${right.slug}) |\n`
      + `| --- | --- | --- |\n${rows.join('\n')}\n`;
  }
  if (path === '/') {
    const now = Date.now();
    const week = currentLaunchWeekStart(new Date(now));
    const status = boardVotingWindow(week, genuine.some(product => product.weekly_vote_count !== undefined), now);
    const deadline = new Date(status.target).toISOString();
    const votingStatus = status.phase === 'live' ? `Voting closes at ${deadline}.`
      : status.phase === 'upcoming' ? `${votingWeekLabel(status.week)} voting window opens at ${deadline}.`
        : status.phase === 'closed' ? 'This week’s voting has closed.' : 'The voting window is opening.';
    const genuineProducts = homepageData.products
      .filter(product => !product.is_sample)
      .map(productLine)
      .join('\n');
    const populatedCategories = homepageData.populatedCategories
      .map(({ category, count }) => `- [${category.name}](/categories/${category.slug}) (${count})`)
      .join('\n');
    return (
      '# SubmitFarm — Launch your product. Get discovered.\n\n' +
      `${homepageIntro}\n\n` +
      'Launch your first product for free during our founding phase. Product approval is required, but feedback credits are not. Payment never changes organic rank or feedback allocation. No visitor or review count is guaranteed.\n\n' +
      `## This week’s launches\n\n${formatLaunchWeek(week)}. ${votingStatus}\n\n[All-time launch rankings](/?view=all)\n\n` +
      (genuineProducts || 'No launches this week yet.') +
      '\n\n[Browse all products](/products)\n\n## Get discovered beyond SubmitFarm\n\n' +
      'Browse places to list your product.\n\n' +
      directoryPreview.map(directory => `- [${directory.name}](/directories/${directory.id})\n`).join('') + '\n' +
      '[Explore directories](/directories) · [Directory MCP](/mcp)\n\n' +
      (populatedCategories ? `## Categories\n\n${populatedCategories}\n\n[View all categories](/categories)\n\n` : '') +
      '## How it works\n\n' +
      '01. Prepare your product — Paste your website, review the extracted information and prepare your product page.\n' +
      '02. Submit for review — Complete your product details and submit them for moderation. During the founding phase, no feedback credits are required.\n' +
      '03. Get ready to launch — Once approved and booked, your product goes live when its week starts.\n\n' +
      '## Why launch on SubmitFarm?\n\n' +
      '- A permanent product page: Give your product a dedicated home with clear information and a concise Markdown representation.\n' +
      '- Useful feedback: Prepare to learn from other makers through SubmitFarm’s planned feedback system.\n' +
      '- Search-friendly discovery: Structured product information designed to support discovery by people and AI assistants.\n' +
      '- Directory automation: Explore directories and prepare submissions using the directory catalog and MCP integration.\n\n' +
      '## Your launch starts with a product URL\n\n' +
      'Prepare a draft now. Nothing is published until the live requirements are met.\n\n' +
      '[Prepare a launch](/submit) · [All products](/products) · [Explore directories](/directories) · [Directory MCP](/mcp)\n'
    );
  }
  if (path === '/today') return markdownFor('/', params, homepageData);
  if (path === '/test-drive') return '# Live test-drives\n\n' + preview + 'Start a signed, session-bound 15-second test-drive against eligible published products by other makers. Personal session records are private and never exposed in Markdown.\n';
  if (path.startsWith('/test-drive/')) return '# Test another maker’s product\n\n[View eligible published products](/test-drive). Authentication is required. Personal sessions remain private.\n';
  if (path === '/products') {
    const list = filtered;
    return `# Explore independent products\n\nBrowse published products from current and past launch weeks.\n\n## Products\n\n${list.map(productLine).join('\n') || 'No products match these filters.'}\n\n[This week’s launches](/) · [Categories](/categories) · [Prepare a product](/submit)\n`;
  }
  if (path === '/categories') return `# Product categories\n\n${preview}${categories.map(c => `- [${c.name}](/categories/${c.slug}): ${c.description}`).join('\n')}\n`;
  if (path.startsWith('/categories/')) {
    const category = getCategory(path.slice('/categories/'.length)); if (!category) return null;
    const list = filtered.filter(p => p.categories.includes(category.slug));
    return `# ${category.name} products\n\n${preview}${category.description}\n\n${list.map(productLine).join('\n') || 'No products match these filters.'}\n\n## Choosing a product\n\n${category.guidance}\n`;
  }
  if (path.startsWith('/products/')) {
    const p = genuine.find(p => p.slug === path.slice('/products/'.length)); if (!p) return null;
    return `# ${escape(p.name)}\n\n${escape(p.tagline)}\n\n${escape(p.description)}\n\n## Who is it for?\n\n${escape(p.audience)}\n\n## Features\n\n${p.features.map(f => `- ${escape(f)}`).join('\n')}\n\n## Details\n\n- Pricing: ${p.pricing}\n- Maker: ${escape(p.maker)}\n- Categories: ${p.categories.map(c => getCategory(c)?.name).filter(Boolean).join(', ')}\n- Completed tests: ${p.completed_test_count}\n- Recorded website clicks: ${p.outbound_click_count}\n`;
  }
  if (path === '/pricing') return '# SubmitFarm pricing\n\n' + preview + 'Proposed one-time USD offers. Purchases are not enabled.\n\n- First product: Free, or optional $15 Product Premium. Additional products require $15 Premium each. Premium belongs to one product for its lifetime; no unlimited products or automatic relaunch.\n- Free receives its earliest available Free week; Premium chooses an available Premium week. Launch your first product for free during our founding phase. Product approval is required, but feedback credits are not. Payment never changes organic rank.\n\n## Proposed automated directory campaigns\n\n' + directoryOffers.map(offer => `- ${offer.count} relevant submissions: $${offer.price} once for one product, including required MCP access.`).join('\n') + '\n\nYour browser-capable assistant performs submissions using our guides and tracking. No guaranteed acceptance, live listing, backlink, traffic or ranking. Paid directory fees and badges require explicit approval. Commercial campaign access is unreleased. [Refund principles](/refund-policy).\n';
  if (path === '/submit') return '# Prepare your product listing\n\n' + preview + 'Prepare editable product details across four steps (Website, Product, Details, Launch). After sign-in, choose Launch for free to submit your first product for review and booking. Eligible listings are scheduled for the earliest available Free week. A draft stays private until its booked launch goes live. Founding Free launches require zero feedback credits. [Privacy notice](/privacy).\n';
  if (path === '/signin' || path === '/signup') return '# SubmitFarm account access\n\n' + (authConfiguration() === 'ready' ? 'Continue with Google or request a six-digit email verification code. Clerk manages authentication. Deployment sign-in verification remains pending. Private account and dashboard data have no Markdown representation.\n' : 'Live sign-in is not configured. Explore sample products or prepare a browser-local draft. No live account is created.\n');
  const page = contentPages[path.slice(1)];
  if (page) return `# ${page.title}\n\n${page.lead}\n\n${page.sections.map(s => `## ${s.title}\n\n${s.paragraphs.join('\n\n')}`).join('\n\n')}\n`;
  return null;
}



