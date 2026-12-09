import * as simpleIcons from 'simple-icons';

export interface TechBrandIcon {
  title: string;
  slug: string;
  hex: string;
  path: string;
}

interface SimpleIconRaw {
  title: string;
  slug: string;
  hex: string;
  path: string;
}

const POPULAR_SLUGS = [
  // Frameworks
  'react',
  'nextdotjs',
  'vuedotjs',
  'svelte',
  'angular',
  'astro',
  'remix',
  'nuxt',
  'django',
  'fastapi',
  'laravel',
  'rubyonrails',
  // Languages & runtimes
  'typescript',
  'javascript',
  'python',
  'go',
  'rust',
  'nodedotjs',
  'tailwindcss',
  // Databases & data
  'postgresql',
  'mysql',
  'sqlite',
  'mongodb',
  'redis',
  'prisma',
  'drizzle',
  'supabase',
  'firebase',
  // Hosting & infrastructure
  'vercel',
  'cloudflare',
  'netlify',
  'railway',
  'flydotio',
  'docker',
  'kubernetes',
  // Services & tools
  'stripe',
  'clerk',
  'auth0',
  'anthropic',
  'github',
] as const;

const ALIAS_TO_SLUG: Record<string, string> = {
  'next.js': 'nextdotjs',
  nextjs: 'nextdotjs',
  next: 'nextdotjs',
  tailwind: 'tailwindcss',
  'tailwind css': 'tailwindcss',
  node: 'nodedotjs',
  'node.js': 'nodedotjs',
  nodejs: 'nodedotjs',
  vue: 'vuedotjs',
  'vue.js': 'vuedotjs',
  vuejs: 'vuedotjs',
  nuxtjs: 'nuxt',
  'nuxt.js': 'nuxt',
  postgres: 'postgresql',
  psql: 'postgresql',
  rails: 'rubyonrails',
  'ruby on rails': 'rubyonrails',
  ts: 'typescript',
  js: 'javascript',
  'anthropic claude': 'anthropic',
  claude: 'anthropic',
  'fly.io': 'flydotio',
  gcloud: 'googlecloud',
  gcp: 'googlecloud',
  k8s: 'kubernetes',
  mongo: 'mongodb',
};

let cachedCatalog: TechBrandIcon[] | null = null;
let cachedBySlug: Map<string, TechBrandIcon> | null = null;
let cachedByTitleLower: Map<string, TechBrandIcon> | null = null;

function ensureCatalog(): {
  catalog: TechBrandIcon[];
  bySlug: Map<string, TechBrandIcon>;
  byTitleLower: Map<string, TechBrandIcon>;
} {
  if (cachedCatalog && cachedBySlug && cachedByTitleLower) {
    return { catalog: cachedCatalog, bySlug: cachedBySlug, byTitleLower: cachedByTitleLower };
  }

  const catalog: TechBrandIcon[] = [];
  const bySlug = new Map<string, TechBrandIcon>();
  const byTitleLower = new Map<string, TechBrandIcon>();

  for (const [key, value] of Object.entries(simpleIcons)) {
    if (!key.startsWith('si') || !value || typeof value !== 'object') continue;
    const raw = value as Partial<SimpleIconRaw>;
    if (!raw.title || !raw.slug || !raw.hex || !raw.path) continue;
    const item: TechBrandIcon = {
      title: raw.title,
      slug: raw.slug,
      hex: raw.hex,
      path: raw.path,
    };
    catalog.push(item);
    bySlug.set(item.slug.toLowerCase(), item);
    byTitleLower.set(item.title.toLowerCase(), item);
  }

  cachedCatalog = catalog;
  cachedBySlug = bySlug;
  cachedByTitleLower = byTitleLower;
  return { catalog, bySlug, byTitleLower };
}

export function resolveTechnologyIcon(name: string): TechBrandIcon | null {
  const cleaned = name.trim().toLowerCase();
  if (!cleaned) return null;
  const { bySlug, byTitleLower } = ensureCatalog();
  const directTitle = byTitleLower.get(cleaned);
  if (directTitle) return directTitle;
  const aliasedSlug = ALIAS_TO_SLUG[cleaned];
  if (aliasedSlug) {
    const aliased = bySlug.get(aliasedSlug);
    if (aliased) return aliased;
  }
  const directSlug = bySlug.get(cleaned.replace(/[^a-z0-9]/g, ''));
  return directSlug ?? null;
}

export function resolveTechnologyIcons(names: string[]): Record<string, TechBrandIcon> {
  const result: Record<string, TechBrandIcon> = {};
  for (const name of names.slice(0, 24)) {
    const clean = name.trim();
    if (!clean) continue;
    const icon = resolveTechnologyIcon(clean);
    if (icon) {
      result[clean.toLowerCase()] = icon;
    }
  }
  return result;
}

export function searchTechnologies(query: string, limit = 24): TechBrandIcon[] {
  const clampedLimit = Math.max(1, Math.min(limit, 48));
  const { catalog, bySlug } = ensureCatalog();
  const normalized = query.trim().toLowerCase();

  if (!normalized) {
    const popular: TechBrandIcon[] = [];
    for (const slug of POPULAR_SLUGS) {
      const found = bySlug.get(slug);
      if (found) popular.push(found);
      if (popular.length >= clampedLimit) break;
    }
    return popular;
  }

  const aliasSlug = ALIAS_TO_SLUG[normalized];
  const compactQuery = normalized.replace(/[^a-z0-9]/g, '');

  const exact: TechBrandIcon[] = [];
  const startsWith: TechBrandIcon[] = [];
  const contains: TechBrandIcon[] = [];

  for (const item of catalog) {
    const titleLower = item.title.toLowerCase();
    const slugLower = item.slug.toLowerCase();

    if (
      titleLower === normalized ||
      slugLower === normalized ||
      (compactQuery && slugLower === compactQuery) ||
      (aliasSlug && slugLower === aliasSlug)
    ) {
      exact.push(item);
      continue;
    }

    if (
      titleLower.startsWith(normalized) ||
      slugLower.startsWith(normalized) ||
      (compactQuery.length >= 2 && slugLower.startsWith(compactQuery))
    ) {
      startsWith.push(item);
      continue;
    }

    if (
      titleLower.includes(normalized) ||
      slugLower.includes(normalized) ||
      (compactQuery.length >= 2 && slugLower.includes(compactQuery))
    ) {
      contains.push(item);
    }
  }

  return [...exact, ...startsWith, ...contains].slice(0, clampedLimit);
}
