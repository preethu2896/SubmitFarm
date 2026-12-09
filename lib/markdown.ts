import { directoryOffers } from '@/lib/offers';
import { authConfiguration } from '@/lib/auth/config';
import { referenceMarkdown } from '@/lib/reference-markdown';
import { contentPages } from '@/lib/content';
import { categories, filterProducts, getCategory, getPopulatedCategories, getProduct, growthStage, parseFilters, products, stageNames, type PopulatedCategory } from '@/lib/catalog';
import { makerQuestions, verdicts } from '@/lib/scout';
import type { Product } from '@/types/product';

export interface HomepageMarkdownData {
  products: readonly Product[];
  populatedCategories: readonly PopulatedCategory[];
}

function escape(value: string): string { return value.replace(/[\\`*_{}\[\]<>|]/g, '\\$&'); }
function productLine(p: Product): string {
  const countLabel = p.is_sample ? `${p.completed_test_count} sample completed tests` : `${p.completed_test_count} completed tests`;
  return `- [${escape(p.name)}](/products/${p.slug}): ${escape(p.tagline)} | ${p.pricing} | ${countLabel}`;
}
export function markdownFor(
  path: string,
  params: Record<string, string | undefined> = {},
  homepageData: HomepageMarkdownData = { products: [], populatedCategories: [] },
): string | null {
  if(path.startsWith('/c/')) path='/categories/'+(path.slice(3)==='ai'?'artificial-intelligence':path.slice(3));
  const reference = referenceMarkdown(path); if (reference) return reference;
  if(path === '/login') path='/signin';
  const aliases: Record<string, string> = { '/directory-service': '/submit-to-directories', '/resources/submission-guide': '/directory-submission', '/refunds': '/refund-policy' };
  if (aliases[path]) return markdownFor(aliases[path], params);
  const preview = '> Build preview. Products, makers, and activity counts are fictional examples. No live test completion or purchases.\n\n';
  if (path === '/') {
    const genuineProducts = homepageData.products
      .filter(product => !product.is_sample)
      .map(productLine)
      .join('\n');
    const populatedCategories = homepageData.populatedCategories
      .map(({ category, count }) => `- [${category.name}](/categories/${category.slug}) (${count})`)
      .join('\n');
    return (
      '# SubmitFarm — Launch your product. Get discovered.\n\n' +
      'Prepare your product page for launch and future discovery. Launch your first product for free during our founding phase. Product approval is required, but feedback credits are not. Payment never changes organic rank or feedback allocation. No visitor or review count is guaranteed.\n\n' +
      '## Discover independent products\n\n' +
      (genuineProducts || 'No published products yet.') +
      '\n\n## Get discovered beyond SubmitFarm\n\n' +
      'Explore relevant directories and prepare your product submissions.\n\n' +
      '[Explore directories](/directories) · [Directory MCP](/mcp)\n\n' +
      '## Categories\n\n' +
      (populatedCategories || 'No populated categories are available right now.') +
      '\n\n[View all categories](/categories)\n\n' +
      '## How it works\n\n' +
      '01. Prepare your product — Paste your website, review the extracted information and prepare your product page.\n' +
      '02. Submit for review — Complete your product details and submit them for moderation. During the founding phase, no feedback credits are required.\n' +
      '03. Get ready to launch — Once approved, your product will be ready for the upcoming weekly launch system.\n\n' +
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
  if (path === '/today') {
    const sampleProducts = filterProducts(parseFilters(params)).map(productLine).join('\n');
    const populatedCategories = getPopulatedCategories(products, 6)
      .map(({ category, count }) => `- [${category.name}](/categories/${category.slug}) (${count})`)
      .join('\n');
    return (
      '# SubmitFarm — Launch your product. Get discovered.\n\n' +
      preview +
      'Prepare your product page for launch and future discovery. Launch your first product for free during our founding phase. Product approval is required, but feedback credits are not. Payment never changes organic rank or feedback allocation. No visitor or review count is guaranteed.\n\n' +
      '## Sample products\n\n' +
      sampleProducts +
      '\n\n## Get discovered beyond SubmitFarm\n\n' +
      'Explore relevant directories and prepare your product submissions.\n\n' +
      '[Explore directories](/directories) · [Directory MCP](/mcp)\n\n' +
      '## Categories\n\n' +
      populatedCategories +
      '\n\n[View all categories](/categories)\n\n' +
      '## How it works\n\n' +
      '01. Prepare your product — Paste your website, review the extracted information and prepare your product page.\n' +
      '02. Submit for review — Complete your product details and submit them for moderation. During the founding phase, no feedback credits are required.\n' +
      '03. Get ready to launch — Once approved, your product will be ready for the upcoming weekly launch system.\n\n' +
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
  if (path === '/test-drive') return '# Live test-drives\n\n' + preview + 'Start a signed, session-bound 15-second test-drive against eligible published products by other makers. Personal session records are private and never exposed in Markdown.\n';
  if (path.startsWith('/test-drive/')) {
    const product = getProduct(path.slice('/test-drive/'.length)); if (!product) return null;
    return `# Practice a test drive with ${product.name}\n\n${preview}Practice only. This fictional product has no live website or test session.\n\n## Take a look\n\n${product.tagline}\n\n${product.features.map(f => '- ' + f).join('\n')}\n\n## Sample maker’s question\n\n${makerQuestions[product.slug]}\n\n## Your perspective\n\nChoose one feedback tag: ${verdicts.map(v => v.label).join('; ')}. An optional note can contain up to 800 characters. Save a private practice note to this browser only. Nothing is submitted, no completed test or launch credit is recorded, and counters remain unchanged. Live test-drives will require authentication, a server-validated session of at least 15 seconds, and a feedback tag.\n\n[View product](/products/${product.slug}) · [Back to Today](/today)\n`;
  }
  if (path === '/products') {
    const list = filterProducts(parseFilters(params));
    return `# Explore independent products\n\n${preview}Discover independent products and help them grow with useful feedback. Prepare your product and submit it for review. During the founding phase, no feedback credits are required. No visitor or review count is guaranteed.\n\n## Products\n\n${list.map(productLine).join('\n') || 'No products match these filters.'}\n\n## How it works\n\n1. Prepare an editable product listing.\n2. Submit for moderation review (no feedback credits required during the founding phase).\n3. Schedule and publish once live booking connects.\n\nGrowth reflects completed tests, not quality. Payment never affects organic ranking, growth, or launch eligibility.\n\n[How it works](/how-it-works) · [Categories](/categories) · [Pricing](/pricing) · [Prepare a local draft](/submit)\n`;
  }
  if (path === '/categories') return `# Product categories\n\n${preview}${categories.map(c => `- [${c.name}](/categories/${c.slug}): ${c.description}`).join('\n')}\n`;
  if (path.startsWith('/categories/')) {
    const category = getCategory(path.slice('/categories/'.length)); if (!category) return null;
    const list = filterProducts({ ...parseFilters(params), category: category.slug });
    return `# ${category.name} products\n\n${preview}${category.description}\n\n${list.map(productLine).join('\n') || 'No products match these filters.'}\n\n## Choosing a product\n\n${category.guidance}\n`;
  }
  if (path.startsWith('/products/')) {
    const p = getProduct(path.slice('/products/'.length)); if (!p) return null;
    return `# ${p.name}\n\n${preview}${p.tagline}\n\n## What is ${p.name}?\n\n${p.description}\n\n## Who is it for?\n\n${p.audience}\n\n## Features\n\n${p.features.map(f => `- ${f}`).join('\n')}\n\n## Details\n\n- Pricing: ${p.pricing} (sample, not verified commercial terms)\n- Platform: ${p.platform}\n- Example maker: ${p.maker}\n- Categories: ${p.categories.map(c => getCategory(c)?.name).join(', ')}\n- Growth: ${stageNames[growthStage(p.completed_test_count)]}\n- Completed tests: ${p.completed_test_count} (sample)\n- Website clicks: ${p.outbound_click_count} (sample actions, not unique people)\n\n## Feedback and testing\n\nNo live feedback, external website, or test completion is available for this fictional example. The workspace illustration is not an actual product screenshot. Growth reflects participation, not quality. Live listings will include source links and last-checked dates.\n`;
  }
  if (path === '/pricing') return '# SubmitFarm pricing\n\n' + preview + 'Proposed one-time USD offers. Purchases are not enabled.\n\n- First product: Free, or optional $15 Product Premium. Additional products require $15 Premium each. Premium belongs to one product for its lifetime; no unlimited products or automatic relaunch.\n- Free receives its earliest available Free week; Premium chooses an available Premium week. Launch your first product for free during our founding phase. Product approval is required, but feedback credits are not. Payment never changes organic rank.\n\n## Proposed automated directory campaigns\n\n' + directoryOffers.map(offer => `- ${offer.count} relevant submissions: $${offer.price} once for one product, including required MCP access.`).join('\n') + '\n\nYour browser-capable assistant performs submissions using our guides and tracking. No guaranteed acceptance, live listing, backlink, traffic or ranking. Paid directory fees and badges require explicit approval. Commercial campaign access is unreleased. [Refund principles](/refund-policy).\n';
  if (path === '/submit') return '# Prepare your product listing\n\n' + preview + 'Prepare editable product details across four steps (Website, Product, Details, Launch). Guests recover preparation automatically in this browser; signed-in users can save private account drafts explicitly. Browser drafts require explicit import. Scraping, asset upload and moderation APIs exist but full hosted acceptance remains pending. Saving a draft does not publish a product. During the founding phase, mandatory feedback credits are disabled while weekly booking and payments remain upcoming. [Privacy notice](/privacy).\n';
  if (path === '/signin' || path === '/signup') return '# SubmitFarm account access\n\n' + (authConfiguration() === 'ready' ? 'Continue with Google or request a six-digit email verification code. Clerk manages authentication. Deployment sign-in verification remains pending. Private account and dashboard data have no Markdown representation.\n' : 'Live sign-in is not configured. Explore sample products or prepare a browser-local draft. No live account is created.\n');
  const page = contentPages[path.slice(1)];
  if (page) return `# ${page.title}\n\n${page.lead}\n\n${page.sections.map(s => `## ${s.title}\n\n${s.paragraphs.join('\n\n')}`).join('\n\n')}\n`;
  return null;
}



