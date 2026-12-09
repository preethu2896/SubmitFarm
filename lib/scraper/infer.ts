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

const CATEGORY_KEYWORDS: ReadonlyArray<{ slug: string; keywords: readonly string[] }> = [
  { slug: 'artificial-intelligence', keywords: ['ai ', 'ai-', 'llm', 'gpt', 'claude', 'openai', 'machine learning', 'copilot', 'ai agent', 'generative ai'] },
  { slug: 'developer-tools', keywords: ['sdk', 'cli', 'api', 'github', 'open source', 'developer', 'devops', 'deployment', 'typescript', 'codebase', 'repository', 'ci/cd', 'debugging'] },
  { slug: 'productivity', keywords: ['workflow', 'tasks', 'notes', 'workspace', 'calendar', 'project management', 'productivity', 'todo', 'time tracking', 'automate'] },
  { slug: 'design', keywords: ['figma', 'ui design', 'wireframe', 'prototype', 'typography', 'color palette', 'vector', 'design system', 'canvas', 'illustration'] },
  { slug: 'marketing', keywords: ['seo', 'backlink', 'newsletter', 'campaign', 'landing page', 'conversion', 'growth', 'waitlist', 'directory submission', 'social media'] },
  { slug: 'analytics', keywords: ['analytics', 'telemetry', 'metrics', 'funnel', 'heatmap', 'tracking', 'attribution', 'dashboard', 'pageviews', 'session replay'] },
  { slug: 'sales', keywords: ['crm', 'pipeline', 'sales', 'outreach', 'lead generation', 'prospecting', 'deals', 'cold email'] },
  { slug: 'finance', keywords: ['invoice', 'invoicing', 'accounting', 'bookkeeping', 'billing', 'expense', 'tax', 'payroll', 'fintech', 'payments', 'payment processing', 'payouts', 'treasury', 'financial infrastructure'] },
  { slug: 'ecommerce', keywords: ['shopify', 'storefront', 'checkout', 'ecommerce', 'e-commerce', 'merchants', 'inventory', 'orders', 'woocommerce'] },
  { slug: 'education', keywords: ['course', 'learning', 'flashcards', 'quiz', 'curriculum', 'students', 'tutorial', 'study', 'lms'] },
  { slug: 'health', keywords: ['fitness', 'workout', 'wellness', 'meditation', 'nutrition', 'habit tracker', 'sleep', 'health'] },
  { slug: 'communication', keywords: ['messaging', 'team chat', 'video call', 'async video', 'inbox', 'email client', 'conferencing'] },
  { slug: 'writing', keywords: ['writing', 'markdown', 'blogging', 'copywriting', 'grammar', 'publishing', 'changelog', 'documentation', 'docs'] },
  { slug: 'video-audio', keywords: ['video editor', 'podcast', 'audio', 'screen recording', 'transcription', 'captions', 'voiceover'] },
  { slug: 'security', keywords: ['encryption', 'password manager', 'authentication', 'sso', '2fa', 'compliance', 'soc 2', 'privacy', 'vulnerability', 'firewall'] },
  { slug: 'no-code', keywords: ['no-code', 'nocode', 'drag and drop', 'form builder', 'website builder', 'webflow', 'framer', 'airtable', 'zapier'] },
  { slug: 'community', keywords: ['online community', 'creator community', 'community forum', 'community platform', 'discussion forum', 'founders community', 'upvotes', 'makers showcase'] },
  { slug: 'hiring', keywords: ['recruiting', 'job board', 'candidates', 'applicant tracking', 'ats', 'hiring', 'resume', 'onboarding'] },
  { slug: 'customer-support', keywords: ['help desk', 'ticketing', 'support inbox', 'knowledge base', 'live chat', 'helpdesk', 'customer support'] },
  { slug: 'consumer', keywords: ['daily planner', 'bookmarks', 'personal', 'ios app', 'android app', 'mac app'] },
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
  { pattern: /ai|artificialintelligence/i, slug: 'artificial-intelligence' },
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
  const hrefCorpus = anchorHrefs.join('\n').toLowerCase();
  const osCorpus = jsonLdOsValues.join(' ').toLowerCase();
  const textLower = visibleText.toLowerCase();

  if (
    /apps\.apple\.com|itunes\.apple\.com/.test(hrefCorpus) ||
    /\bios\b|iphone|ipad/.test(osCorpus) ||
    /\bdownload for ios\b|\bios app\b/i.test(visibleText)
  ) {
    found.add('iOS');
  }
  if (
    /play\.google\.com\/store\/apps/.test(hrefCorpus) ||
    /\bandroid\b/.test(osCorpus) ||
    /\bdownload for android\b|\bgoogle play\b/i.test(visibleText)
  ) {
    found.add('Android');
  }
  if (
    /chromewebstore\.google\.com|chrome\.google\.com\/webstore/.test(hrefCorpus) ||
    /\bchrome extension\b|\badd to chrome\b/i.test(visibleText)
  ) {
    found.add('Chrome extension');
  }
  if (/\.dmg(?:$|\?)|brew\s+install|--cask|\bmacos\b|\bmac app\b/i.test(`${hrefCorpus} ${visibleText}`) || /\bmac(?:os)?\b/.test(osCorpus)) {
    found.add('Mac');
  }
  if (/\.exe(?:$|\?)|\.msi(?:$|\?)|\bwindows\b/i.test(`${hrefCorpus} ${osCorpus}`) || /\bdownload for windows\b/i.test(visibleText)) {
    found.add('Windows');
  }
  if (/\.appimage(?:$|\?)|\.deb(?:$|\?)|\.rpm(?:$|\?)|\blinux\b/i.test(`${hrefCorpus} ${osCorpus}`) || /\bdownload for linux\b/i.test(visibleText)) {
    found.add('Linux');
  }
  if (/\bnpm install\b|\bnpx\b|\bpip install\b|\bbrew install\b|\bcargo install\b|\bcli tool\b|\bcommand[- ]line\b/i.test(visibleText)) {
    found.add('CLI');
  }
  if (/\/api-docs|\/swagger|\/openapi|\brest api\b|\bgraphql api\b|\bsdk\b/i.test(`${hrefCorpus} ${textLower}`)) {
    found.add('API');
  }
  if (
    found.size === 0 ||
    /\bweb\b/.test(osCorpus) ||
    /\bweb app\b|\bbrowser\b|\bsaas\b|\bdashboard\b|\bonline\b|\blog in\b|\bsign up\b/i.test(textLower)
  ) {
    found.add('Web');
  }

  return Array.from(found);
}

export function inferCategories(
  corpusText: string,
  jsonLdCategories: readonly string[],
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

  const lower = ` ${corpusText.toLowerCase()} `;
  for (const entry of CATEGORY_KEYWORDS) {
    let hits = 0;
    for (const kw of entry.keywords) {
      if (lower.includes(kw)) {
        hits += 1;
      }
    }
    if (hits > 0) bump(entry.slug, hits);
  }

  return Array.from(scores.entries())
    .filter(([, score]) => score >= 2)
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

  // Commercial paid/freemium pricing takes precedence if explicit paid plans exist alongside an open-source repo/SDK
  let sawZeroOffer = false;
  let sawPaidOffer = false;
  for (const offer of jsonLdOffers) {
    if (offer.price === 0 || offer.price === '0' || offer.price === '0.00') sawZeroOffer = true;
    else if (offer.price !== undefined && offer.price !== null && String(offer.price).trim() !== '') {
      const numeric = Number(offer.price);
      if (Number.isFinite(numeric) && numeric > 0) sawPaidOffer = true;
    }
  }
  const hasFreePlan = /\bfree plan\b|\bfree tier\b|\bstart for free\b|\bfree forever\b|\$0\b/.test(lower);
  const hasPaidTier = /\$\d+(?:\.\d{2})?\s*\/\s*(?:mo|month|yr|year|seat|user)|\bpro plan\b|\benterprise plan\b|\bpaid plan\b/.test(lower);

  if ((sawZeroOffer && sawPaidOffer) || (hasFreePlan && hasPaidTier)) return 'Freemium';
  if (
    hasPublicSourceRepo &&
    /\bopen[- ]source\b|\bmit license\b|\bapache[- ]2\.0\b|\bgpl[- ]3\.0\b/.test(lower)
  ) {
    return 'Open source';
  }
  if (sawPaidOffer || hasPaidTier) return 'Paid';
  if (/\b100% free\b|\bcompletely free\b|\bfree and open source\b/.test(lower) || sawZeroOffer) return 'Free';

  return null;
}

export function extractAudienceAndAlternatives(
  visibleText: string,
  jsonLdAudiences: readonly string[],
): { audience: string | null; alternatives: string | null } {
  let audience: string | null = null;
  for (const candidate of jsonLdAudiences) {
    const clean = candidate.replace(/\s+/g, ' ').trim();
    if (clean.length >= 3 && clean.length <= MAX_AUDIENCE_LENGTH) {
      audience = clean;
      break;
    }
  }
  if (!audience) {
    const audMatch = /\b(?:built|made|designed)\s+for\s+([^.!?;\n]{4,120})/i.exec(visibleText);
    if (audMatch?.[1]) {
      const candidate = audMatch[1].replace(/\s+/g, ' ').trim();
      if (candidate.length >= 4 && candidate.length <= MAX_AUDIENCE_LENGTH) {
        audience = candidate;
      }
    }
  }

  let alternatives: string | null = null;
  const altMatch = /\b(?:alternative\s+to|replaces)\s+([^.!?;\n]{3,120})/i.exec(visibleText);
  if (altMatch?.[1]) {
    const candidate = altMatch[1].replace(/\s+/g, ' ').trim();
    if (candidate.length >= 3 && candidate.length <= MAX_ALTERNATIVES_LENGTH) {
      alternatives = candidate;
    }
  }

  return { audience, alternatives };
}
