import { categories } from '@/lib/catalog';
import {
  MAX_ALTERNATIVES_LENGTH,
  MAX_AUDIENCE_LENGTH,
  MAX_CATEGORIES,
  MAX_TECH_LENGTH,
  MAX_TECHNOLOGIES,
  SOCIAL_PLATFORM_CONFIG,
  normalizeInputUrl,
  validateSocialUrl,
  type PlatformOption,
  type SocialLinks,
  type SocialPlatformKey,
} from '@/lib/drafts';
import type { PricingModel } from '@/types/product';

const VALID_CATEGORY_SLUGS = new Set(categories.map(c => c.slug));

const CATEGORY_KEYWORDS: ReadonlyArray<{ slug: string; keywords: readonly string[]; regex?: RegExp }> = [
  {
    slug: 'artificial-intelligence',
    keywords: ['artificial intelligence', 'llm', 'gpt', 'claude', 'openai', 'machine learning', 'copilot', 'ai agent', 'generative ai', 'ai-powered', 'ai assistant', 'chatbot', 'neural'],
    regex: /\b(?:ai|llms?|chatgpt)\b/i,
  },
  {
    slug: 'developer-tools',
    keywords: ['sdk', 'cli', 'developer', 'devops', 'deployment', 'typescript', 'codebase', 'repository', 'ci/cd', 'debugging', 'webhooks', 'rest api', 'graphql'],
    regex: /\b(?:api|apis|sdk|cli|devops)\b/i,
  },
  {
    slug: 'productivity',
    keywords: ['workflow', 'task management', 'notes', 'workspace', 'calendar', 'project management', 'productivity', 'todo', 'to-do', 'time tracking', 'automate', 'scheduling', 'pdf tools', 'pdf converter', 'pdf editor', 'file tools', 'document tools', 'document converter'],
    regex: /\b(?:merge|compress|convert|split|edit) (?:pdfs?|documents?|files?)\b/i,
  },
  {
    slug: 'design',
    keywords: ['figma', 'ui design', 'ux design', 'wireframe', 'prototype', 'typography', 'color palette', 'vector', 'design system', 'canvas', 'illustration', 'mockup'],
  },
  {
    slug: 'marketing',
    keywords: ['influencer marketing', 'creator marketing', 'content marketing', 'email marketing', 'affiliate marketing', 'product launch', 'brand partnerships', 'backlink', 'newsletter', 'campaign', 'landing page', 'conversion', 'waitlist', 'directory submission', 'social media'],
    regex: /\b(?:seo|marketing|growth)\b/i,
  },
  {
    slug: 'analytics',
    keywords: ['analytics', 'telemetry', 'metrics', 'funnel', 'heatmap', 'tracking', 'attribution', 'dashboard', 'pageviews', 'session replay', 'insights'],
  },
  {
    slug: 'sales',
    keywords: ['pipeline', 'outreach', 'lead generation', 'prospecting', 'deals', 'cold email', 'sales automation'],
    regex: /\b(?:crm|sales|b2b)\b/i,
  },
  {
    slug: 'finance',
    keywords: ['invoice', 'invoicing', 'accounting', 'bookkeeping', 'billing', 'expense', 'tax', 'payroll', 'fintech', 'payments', 'payment processing', 'payouts', 'treasury', 'financial infrastructure'],
  },
  {
    slug: 'ecommerce',
    keywords: ['shopify', 'storefront', 'checkout', 'ecommerce', 'e-commerce', 'merchants', 'inventory', 'orders', 'woocommerce', 'online store'],
  },
  {
    slug: 'education',
    keywords: ['course', 'learning', 'flashcards', 'quiz', 'curriculum', 'students', 'tutorial', 'study', 'coaching', 'edtech'],
    regex: /\b(?:lms|education)\b/i,
  },
  {
    slug: 'health',
    keywords: ['fitness', 'workout', 'wellness', 'meditation', 'nutrition', 'habit tracker', 'sleep', 'mental health', 'telehealth'],
  },
  {
    slug: 'communication',
    keywords: ['messaging', 'team chat', 'video call', 'async video', 'inbox', 'email client', 'conferencing', 'team communication'],
  },
  {
    slug: 'writing',
    keywords: ['writing', 'markdown', 'blogging', 'copywriting', 'grammar', 'publishing', 'changelog', 'documentation', 'knowledge base'],
  },
  {
    slug: 'video-audio',
    keywords: ['video editor', 'video tools', 'video converter', 'video compressor', 'video recording', 'live streaming', 'podcast', 'audio editor', 'screen recording', 'transcription', 'captions', 'voiceover', 'text to speech'],
  },
  {
    slug: 'security',
    keywords: ['encryption', 'password manager', 'authentication', 'compliance', 'soc 2', 'privacy tools', 'privacy protection', 'vulnerability scanner', 'firewall', 'zero trust'],
    regex: /\b(?:sso|2fa|mfa|security)\b/i,
  },
  {
    slug: 'no-code',
    keywords: ['no-code', 'nocode', 'drag and drop', 'form builder', 'website builder', 'webflow', 'framer', 'airtable', 'zapier', 'visual builder'],
  },
  {
    slug: 'community',
    keywords: ['online community', 'creator community', 'community forum', 'community platform', 'discussion forum', 'founders community', 'upvotes', 'makers showcase', 'creators'],
  },
  {
    slug: 'hiring',
    keywords: ['recruiting', 'job board', 'candidates', 'applicant tracking', 'hiring', 'resume', 'onboarding', 'talent'],
    regex: /\b(?:ats|hr)\b/i,
  },
  {
    slug: 'customer-support',
    keywords: ['help desk', 'ticketing', 'support inbox', 'live chat', 'helpdesk', 'customer support', 'customer service'],
  },
  {
    slug: 'consumer',
    keywords: ['daily planner', 'bookmarks', 'ios app', 'android app', 'mac app', 'habits', 'lifestyle'],
  },
];

const JSON_LD_CATEGORY_MAP: ReadonlyArray<{ pattern: RegExp; slug: string }> = [
  { pattern: /developerapplication|developer|programming|softwareengineering/i, slug: 'developer-tools' },
  { pattern: /businessapplication|productivity|office/i, slug: 'productivity' },
  { pattern: /designapplication|multimedia|graphics/i, slug: 'design' },
  { pattern: /financeapplication|finance|accounting/i, slug: 'finance' },
  { pattern: /educationalapplication|education/i, slug: 'education' },
  { pattern: /healthapplication|lifestyle/i, slug: 'health' },
  { pattern: /securityapplication|security/i, slug: 'security' },
  { pattern: /socialnetworking|communication/i, slug: 'communication' },
  { pattern: /shoppingapplication|ecommerce/i, slug: 'ecommerce' },
  { pattern: /\bai\b|artificial[ -]?intelligence/i, slug: 'artificial-intelligence' },
  { pattern: /analytics/i, slug: 'analytics' },
  { pattern: /marketing|seo/i, slug: 'marketing' },
];

const TECH_HEADER_SIGNATURES: ReadonlyArray<{ label: string; header: string; pattern: RegExp }> = [
  { label: 'Next.js', header: 'x-powered-by', pattern: /next\.js/i },
  { label: 'Vercel', header: 'server', pattern: /vercel/i },
  { label: 'Vercel', header: 'x-vercel-id', pattern: /.+/ },
  { label: 'Cloudflare', header: 'server', pattern: /cloudflare/i },
  { label: 'Cloudflare', header: 'cf-ray', pattern: /.+/ },
  { label: 'Express', header: 'x-powered-by', pattern: /express/i },
  { label: 'PHP', header: 'x-powered-by', pattern: /php/i },
  { label: 'Shopify', header: 'x-shopid', pattern: /.+/ },
];

const TECH_HTML_SIGNATURES: ReadonlyArray<{ label: string; pattern: RegExp }> = [
  { label: 'Next.js', pattern: /\/_next\/static|__NEXT_DATA__|self\.__next_f/i },
  { label: 'React', pattern: /data-reactroot|__reactContainer|react-dom(?:\.production)?\.js/i },
  { label: 'Nuxt', pattern: /\/_nuxt\/|__NUXT__/i },
  { label: 'Vue', pattern: /data-v-[0-9a-f]{4,}|vue(?:\.runtime)?(?:\.global)?(?:\.prod)?\.js/i },
  { label: 'Astro', pattern: /astro-island|name="generator"[^>]*Astro/i },
  { label: 'Svelte', pattern: /__sveltekit|svelte-[a-z0-9]+/i },
  { label: 'Remix', pattern: /__remixContext/i },
  { label: 'Tailwind CSS', pattern: /tailwindcss|--tw-ring-offset-color|--tw-border-spacing-x/i },
  { label: 'Clerk', pattern: /clerk\.browser\.js|clerk\.accounts\.dev|__clerk_db_jwt/i },
  { label: 'Supabase', pattern: /https:\/\/[a-z0-9]{12,}\.supabase\.co|@supabase\/supabase-js/i },
  { label: 'Stripe', pattern: /src=["'][^"']*js\.stripe\.com|checkout\.stripe\.com/i },
  { label: 'OpenAI API', pattern: /api\.openai\.com/i },
  { label: 'Anthropic Claude', pattern: /api\.anthropic\.com/i },
  { label: 'WordPress', pattern: /\/wp-content\/|\/wp-includes\/|name="generator"[^>]*WordPress/i },
  { label: 'Shopify', pattern: /cdn\.shopify\.com|Shopify\.theme/i },
  { label: 'Webflow', pattern: /website-files\.com|data-wf-site/i },
  { label: 'Framer', pattern: /framerusercontent\.com|name="generator"[^>]*Framer/i },
  { label: 'PostHog', pattern: /app\.posthog\.com|us\.i\.posthog\.com/i },
];

export function detectTechnologies(
  html: string,
  responseHeaders: Record<string, string | string[] | undefined>,
): string[] {
  const found: string[] = [];
  const seen = new Set<string>();

  const addTech = (label: string): void => {
    const clean = label.trim();
    if (!clean || clean.length > MAX_TECH_LENGTH) return;
    const key = clean.toLowerCase();
    if (seen.has(key) || found.length >= MAX_TECHNOLOGIES) return;
    seen.add(key);
    found.push(clean);
  };

  for (const sig of TECH_HEADER_SIGNATURES) {
    const raw = responseHeaders[sig.header] ?? responseHeaders[sig.header.toLowerCase()];
    const joined = Array.isArray(raw) ? raw.join('; ') : raw ?? '';
    if (joined && sig.pattern.test(joined)) {
      addTech(sig.label);
    }
  }

  for (const sig of TECH_HTML_SIGNATURES) {
    if (sig.pattern.test(html)) {
      addTech(sig.label);
    }
  }

  return found;
}

export function extractSocialLinks(
  anchorHrefs: readonly string[],
  sameAsUrls: readonly string[],
  twitterSiteMeta?: string | null,
): SocialLinks {
  const out: SocialLinks = {};
  const candidates = [...anchorHrefs, ...sameAsUrls];

  if (twitterSiteMeta) {
    const handle = twitterSiteMeta.trim().replace(/^@/, '');
    if (/^[a-zA-Z0-9_]{1,30}$/.test(handle)) {
      candidates.push(`https://x.com/${handle}`);
    }
  }

  for (const raw of candidates) {
    const normalized = normalizeInputUrl(raw);
    if (!normalized) continue;
    let parsed: URL;
    try {
      parsed = new URL(normalized);
    } catch {
      continue;
    }
    const cleanUrl = `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '');
    for (const cfg of SOCIAL_PLATFORM_CONFIG) {
      if (out[cfg.key as SocialPlatformKey]) continue;
      // Skip bare homepage domain links like https://github.com or https://x.com/intent/tweet
      const pathParts = parsed.pathname.split('/').filter(Boolean);
      if (pathParts.length === 0) continue;
      if (cfg.key === 'x' && ['intent', 'share', 'home', 'search'].includes(pathParts[0].toLowerCase())) continue;
      if (cfg.key === 'github' && ['features', 'pricing', 'about', 'login', 'signup', 'topics'].includes(pathParts[0].toLowerCase())) continue;
      if (cfg.key === 'facebook' && ['sharer.php', 'share.php', 'tr'].includes(pathParts[0].toLowerCase())) continue;
      if (!validateSocialUrl(cfg.key, cleanUrl)) {
        out[cfg.key] = cleanUrl;
      }
    }
  }

  return out;
}

export function detectPlatforms(
  visibleText: string,
  anchorHrefs: readonly string[],
  jsonLdOsValues: readonly string[],
): PlatformOption[] {
  const found = new Set<PlatformOption>();
  const links = anchorHrefs.flatMap(href => {
    try { return [new URL(href)]; } catch { return []; }
  });
  const hasDownload = (extension: RegExp) => links.some(url => extension.test(url.pathname));
  const hrefCorpus = links.map(url => url.pathname).join('\n');
  const bothMobile = /\bon both (?:ios and android|android and ios)\b/i.test(visibleText);
  const osCorpus = jsonLdOsValues.join(' ').toLowerCase();
  const textLower = visibleText.toLowerCase();

  if (
    links.some(url => /^(?:apps|itunes)\.apple\.com$/.test(url.hostname) && /\/app\//.test(url.pathname)) ||
    bothMobile ||
    /\bios\b|iphone|ipad/.test(osCorpus) ||
    /\bdownload on the app store\b|\bdownload for ios\b|\bios app\b|\biphone app\b|\bipad app\b/i.test(visibleText)
  ) {
    found.add('iOS');
  }
  if (
    links.some(url => url.hostname === 'play.google.com' && url.pathname === '/store/apps/details') ||
    bothMobile ||
    /\bandroid\b/.test(osCorpus) ||
    /\bget it on google play\b|\bdownload for android\b|\bandroid app\b/i.test(visibleText)
  ) {
    found.add('Android');
  }
  if (
    links.some(url => (url.hostname === 'chromewebstore.google.com' || url.hostname === 'chrome.google.com') &&
      /\/detail\//.test(url.pathname)) ||
    /\bchrome extension\b|\badd to chrome\b|\bchrome web store\b/i.test(visibleText)
  ) {
    found.add('Chrome extension');
  }
  if (
    hasDownload(/\.(?:dmg|pkg)$/i) ||
    /brew\s+install|--cask|\bdownload for mac\b|\bsupports macos\b|\bmacos app\b|\bmac app\b/i.test(visibleText) ||
    /\bmac(?:os)?\b/.test(osCorpus)
  ) {
    found.add('Mac');
  }
  if (
    hasDownload(/\.(?:exe|msi|msix)$/i) || /\bwindows\b/i.test(osCorpus) ||
    /\bdownload for windows\b|\bwindows app\b/i.test(visibleText)
  ) {
    found.add('Windows');
  }
  if (
    hasDownload(/\.(?:appimage|deb|rpm)$/i) || /\blinux\b/i.test(osCorpus) ||
    /\bdownload for linux\b|\bflatpak\b|\bsnapcraft\b/i.test(visibleText)
  ) {
    found.add('Linux');
  }
  if (/\bnpm install\b|\bnpx\s+[a-z0-9@/_-]+|\bpip install\b|\bbrew install\b|\bcargo install\b|\bcli tool\b|\bcommand[- ]line\b/i.test(visibleText)) {
    found.add('CLI');
  }
  if (/\/api-docs|\/swagger|\/openapi|\/docs\/api|\brest api\b|\bgraphql api\b|\bapi reference\b|\bwebhooks\b/i.test(`${hrefCorpus} ${textLower}`)) {
    found.add('API');
  }
  if (
    /\bweb\b/.test(osCorpus) ||
    /\bweb app(?:lication)?\b|\bweb version\b|\bbrowser[- ]based\b|\b(?:in|from) (?:your|the) browser\b|\bworks? (?:in|on) (?:any|a|the) browser\b|\bonline (?:scheduling|bookings?|toolkit|tools?)\b/i.test(textLower)
  ) {
    found.add('Web');
  }

  return Array.from(found);
}

export function inferCategories(
  corpusText: string,
  jsonLdCategories: readonly string[],
  headlineCorpus = '',
): string[] {
  const scores = new Map<string, number>();
  const bump = (slug: string, pts: number): void => {
    if (!VALID_CATEGORY_SLUGS.has(slug)) return;
    scores.set(slug, (scores.get(slug) ?? 0) + pts);
  };

  for (const rawCat of jsonLdCategories) {
    for (const rule of JSON_LD_CATEGORY_MAP) {
      if (rule.pattern.test(rawCat)) bump(rule.slug, 4);
    }
  }

  const words = (value: string) => ` ${value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `;
  const headlineWords = words(headlineCorpus);
  const bodyWords = words(corpusText);
  const bodyScores = new Map<string, number>();

  for (const entry of CATEGORY_KEYWORDS) {
    const headlineMatches = entry.keywords.filter(keyword => headlineWords.includes(words(keyword))).length
      + Number(entry.regex?.test(headlineCorpus) ?? false);
    const bodyMatches = entry.keywords.filter(keyword => bodyWords.includes(words(keyword))).length
      + Number(entry.regex?.test(corpusText) ?? false);
    if (headlineMatches > 0) bump(entry.slug, headlineMatches * 3 + Math.min(2, bodyMatches));
    if (bodyMatches >= 3) bodyScores.set(entry.slug, bodyMatches);
  }

  // Navigation and feature lists can support a headline match, but should not add
  // unrelated categories when the page already describes what the product does.
  const ranked = scores.size > 0 ? scores : bodyScores;
  return Array.from(ranked.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, MAX_CATEGORIES)
    .map(([slug]) => slug);
}

export function inferPricing(
  corpusText: string,
  jsonLdOffers: ReadonlyArray<{ price?: string | number | null }>,
  hasPublicSourceRepo: boolean,
): PricingModel | null {
  const lower = corpusText.toLowerCase();

  let sawZeroOffer = false;
  let sawPaidOffer = false;
  for (const offer of jsonLdOffers) {
    if (offer.price === 0 || offer.price === '0' || offer.price === '0.00') sawZeroOffer = true;
    else if (offer.price !== undefined && offer.price !== null && String(offer.price).trim() !== '') {
      const numeric = Number(offer.price);
      if (Number.isFinite(numeric) && numeric > 0) sawPaidOffer = true;
    }
  }
  const hasFreePlan = /\bfree plan\b|\bfree tier\b|\bfree to start\b|\bstart(?:ing)? for free\b|\btry(?:ing)? for free\b|\bfree forever\b|\bget started free\b|\bno credit card required\b|\$0\b/i.test(
    lower,
  );
  const hasPaidTier =
    /(?:[$€£₹]|usd|eur|gbp)\s?\d+(?:[.,]\d{1,2})?\s*(?:\/\s*|\bper\s+)(?:mo|month|yr|year|seat|user|member)|\bbilled (?:monthly|annually|yearly)\b|\bpro plan\b|\benterprise plan\b|\bpaid plan\b|\bstarter plan\b|\bstarting at\s+(?:[$€£₹])\d+/i.test(
      lower,
    );

  if ((sawZeroOffer && sawPaidOffer) || (hasFreePlan && hasPaidTier)) return 'Freemium';
  if (
    hasPublicSourceRepo &&
    /\bopen[- ]source\b|\bmit license\b|\bapache[- ]2\.0\b|\bgpl[- ]3\.0\b/i.test(lower)
  ) {
    return 'Open source';
  }
  if (sawPaidOffer || hasPaidTier) return 'Paid';
  if (/\b100% free\b|\bcompletely free\b|\bfree and open source\b|\bfree tools?\b|\bfree (?:online )?(?:pdf|image|video|file)\b.{0,48}\btools?\b/i.test(lower) || sawZeroOffer) {
    return 'Free';
  }

  return null;
}

const GENERIC_AUDIENCE_NOISE = /^(?:everyone|anyone|you|all|users|people|free|more|now|businesses only)$/i;

function cleanPhrase(raw: string): string {
  return raw
    .replace(/\s+/g, ' ')
    .replace(/^[,:;\-\s]+|[,:;\-\s.]+$/g, '')
    .trim();
}

export function extractAudienceAndAlternatives(
  visibleText: string,
  jsonLdAudiences: readonly string[],
): { audience: string | null; alternatives: string | null } {
  let audience: string | null = null;
  for (const candidate of jsonLdAudiences) {
    const clean = cleanPhrase(candidate);
    if (clean.length >= 3 && clean.length <= MAX_AUDIENCE_LENGTH && !GENERIC_AUDIENCE_NOISE.test(clean)) {
      audience = clean;
      break;
    }
  }
  if (!audience) {
    const audRegex =
      /\b(?:built|made|designed|crafted|created|tailored|ideal|perfect)\s+for\s+([^.!?\n]{4,110})/i;
    const audMatch = audRegex.exec(visibleText);
    if (audMatch?.[1]) {
      const clipped = audMatch[1].split(/\s+(?:who|that|with|without|to\s+[a-z]+)\b/i)[0] ?? audMatch[1];
      const candidate = cleanPhrase(clipped);
      if (
        candidate.length >= 4 &&
        candidate.length <= MAX_AUDIENCE_LENGTH &&
        !GENERIC_AUDIENCE_NOISE.test(candidate)
      ) {
        audience = candidate;
      }
    }
  }
  if (!audience) {
    const trustedRegex = /\btrusted by\s+([a-z0-9\s,&+\-]{4,90}?)(?:\.|!|\?|\n|\bworldwide\b|\bglobally\b)/i;
    const trustedMatch = trustedRegex.exec(visibleText);
    if (trustedMatch?.[1]) {
      const candidate = cleanPhrase(trustedMatch[1]);
      if (
        candidate.length >= 4 &&
        candidate.length <= MAX_AUDIENCE_LENGTH &&
        !/^\d+[k+]*\s*$/.test(candidate) &&
        !GENERIC_AUDIENCE_NOISE.test(candidate)
      ) {
        audience = candidate;
      }
    }
  }

  let alternatives: string | null = null;
  const altRegex =
    /\b(?:alternatives?\s+to|replaces|switching\s+from|migrate\s+from)\s+([^.!?\n]{3,110})/i;
  const altMatch = altRegex.exec(visibleText);
  if (altMatch?.[1]) {
    const clipped = altMatch[1].split(/\s+(?:without|with|for|in|at|on|that|because|while)\b/i)[0] ?? altMatch[1];
    const candidate = cleanPhrase(clipped);
    if (candidate.length >= 3 && candidate.length <= MAX_ALTERNATIVES_LENGTH && !/^it\b/i.test(candidate)) {
      alternatives = candidate;
    }
  }

  return { audience, alternatives };
}
