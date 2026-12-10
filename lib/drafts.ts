export const DRAFT_KEY = 'submitfarm:product-draft:v1';
export const WIZARD_STATE_KEY = 'submitfarm:submit-wizard:v1';
export const WIZARD_IMPORT_KEY = 'submitfarm:wizard-import-key:v1';

export type WizardStep = 1 | 2 | 3 | 4;

export const PLATFORM_OPTIONS = [
  'Web',
  'iOS',
  'Android',
  'Mac',
  'Windows',
  'Linux',
  'Chrome extension',
  'API',
  'CLI',
] as const;
export type PlatformOption = (typeof PLATFORM_OPTIONS)[number];

export const PRICING_OPTIONS = ['Free', 'Freemium', 'Paid', 'Open source'] as const;

export const SOCIAL_PLATFORM_CONFIG = [
  {
    key: 'github',
    label: 'GitHub',
    placeholder: 'https://github.com/you/project',
    hosts: ['github.com'],
  },
  {
    key: 'x',
    label: 'X',
    placeholder: 'https://x.com/yourproduct',
    hosts: ['x.com', 'twitter.com'],
  },
  {
    key: 'threads',
    label: 'Threads',
    placeholder: 'https://threads.com/@yourproduct',
    hosts: ['threads.com', 'threads.net'],
  },
  {
    key: 'instagram',
    label: 'Instagram',
    placeholder: 'https://instagram.com/yourproduct',
    hosts: ['instagram.com'],
  },
  {
    key: 'facebook',
    label: 'Facebook',
    placeholder: 'https://facebook.com/yourproduct',
    hosts: ['facebook.com', 'fb.com'],
  },
  {
    key: 'reddit',
    label: 'Reddit',
    placeholder: 'https://reddit.com/r/yourproduct',
    hosts: ['reddit.com'],
  },
] as const;

export type SocialPlatformKey = (typeof SOCIAL_PLATFORM_CONFIG)[number]['key'];
export type SocialLinks = Partial<Record<SocialPlatformKey, string>>;

export const SUGGESTED_TECHNOLOGIES = [
  'React',
  'Next.js',
  'TypeScript',
  'Tailwind CSS',
  'Node.js',
  'Python',
  'PostgreSQL',
  'Supabase',
  'Clerk',
  'Stripe',
  'Docker',
  'Playwright',
  'OpenAI API',
  'Anthropic Claude',
  'Cloudflare',
] as const;

export const MAX_CATEGORIES = 3;
export const MAX_TECHNOLOGIES = 12;
export const MAX_TECH_LENGTH = 40;
export const MAX_AUDIENCE_LENGTH = 500;
export const MAX_ALTERNATIVES_LENGTH = 500;
export const MAX_LAUNCH_COMMENT_LENGTH = 1500;
export const MAX_SOCIAL_URL_LENGTH = 300;

export interface WizardInferredFields {
  name?: boolean;
  tagline?: boolean;
  description?: boolean;
  technologies?: boolean;
  socialLinks?: boolean;
  categories?: boolean;
  pricing?: boolean;
  pricingManual?: boolean;
  platforms?: boolean;
  audience?: boolean;
  alternatives?: boolean;
  slugManual?: boolean;
}

export interface ValidatedWizardSteps {
  product?: boolean;
  details?: boolean;
}

export type ExtractionSource = 'imported' | 'manual' | 'failed';

export interface WizardPreviewMedia {
  favicon: string | null;
  ogImage: string | null;
  screenshots?: string[];
}

export interface WizardRecoveryState {
  entered: boolean;
  step: WizardStep;
  website: string;
  inferred: WizardInferredFields;
  validatedSteps?: ValidatedWizardSteps;
  extractionSource?: ExtractionSource;
  preview?: WizardPreviewMedia | null;
  launchPlan?: 'free' | 'premium';
  preferredWeek?: string;
  updatedAt: string;
}

export interface ProductDraft {
  website: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  categories: string[];
  pricing: string;
  technologies: string[];
  socialLinks: SocialLinks;
  platforms: PlatformOption[];
  audience: string;
  alternatives: string;
  slug: string;
  launchComment: string;
  savedAt: string;
}

export function normalizeInputUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}([:/].*)?$/i.test(trimmed)) return `https://${trimmed}`;
  return trimmed;
}

export function isPublicWebUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function validateSocialUrl(key: SocialPlatformKey, raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.length > MAX_SOCIAL_URL_LENGTH) {
    return `${SOCIAL_PLATFORM_CONFIG.find(item => item.key === key)?.label ?? key} link must be ${MAX_SOCIAL_URL_LENGTH} characters or shorter.`;
  }
  const normalized = normalizeInputUrl(trimmed);
  if (!isPublicWebUrl(normalized)) {
    return `Enter a valid ${SOCIAL_PLATFORM_CONFIG.find(item => item.key === key)?.label ?? key} HTTP or HTTPS URL.`;
  }
  const config = SOCIAL_PLATFORM_CONFIG.find(item => item.key === key);
  if (!config) return 'Unsupported social platform.';
  try {
    const hostname = new URL(normalized).hostname.toLowerCase().replace(/^www\./, '');
    const allowed = config.hosts.some(host => hostname === host || hostname.endsWith(`.${host}`));
    if (!allowed) {
      return `${config.label} link must use ${config.hosts.join(' or ')}.`;
    }
    return null;
  } catch {
    return `Enter a valid ${config.label} URL.`;
  }
}

export function normalizeTechnologyList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const clean: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed || trimmed.length > MAX_TECH_LENGTH) continue;
    const lower = trimmed.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    clean.push(trimmed);
    if (clean.length >= MAX_TECHNOLOGIES) break;
  }
  return clean;
}

export function normalizePlatformList(raw: unknown): PlatformOption[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<PlatformOption>();
  for (const item of raw) {
    if (typeof item === 'string' && (PLATFORM_OPTIONS as readonly string[]).includes(item)) {
      seen.add(item as PlatformOption);
    }
  }
  return Array.from(seen);
}

export function normalizeSocialLinks(raw: unknown): SocialLinks {
  if (!raw || typeof raw !== 'object') return {};
  const record = raw as Record<string, unknown>;
  const out: SocialLinks = {};
  for (const cfg of SOCIAL_PLATFORM_CONFIG) {
    const val = record[cfg.key];
    if (typeof val === 'string' && val.trim().length > 0 && val.trim().length <= MAX_SOCIAL_URL_LENGTH) {
      out[cfg.key] = val.trim();
    }
  }
  return out;
}

export function parseDraft(value: unknown): ProductDraft | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  const requiredStrings: Array<
    'website' | 'name' | 'tagline' | 'description' | 'pricing' | 'savedAt'
  > = ['website', 'name', 'tagline', 'description', 'pricing', 'savedAt'];
  if (!requiredStrings.every(key => typeof record[key] === 'string')) return null;

  const website = record.website as string;
  const name = record.name as string;
  const tagline = record.tagline as string;
  const description = record.description as string;
  const pricing = record.pricing as string;
  const savedAt = record.savedAt as string;

  if (name.length > 60 || tagline.length > 120 || description.length > 2000 || website.length > 2048) {
    return null;
  }

  const rawCategories = Array.isArray(record.categories)
    ? Array.from(new Set(record.categories.filter((c): c is string => typeof c === 'string' && c.length > 0))).slice(
        0,
        MAX_CATEGORIES,
      )
    : [];
  const legacyCategory = typeof record.category === 'string' ? record.category : '';
  const categories = rawCategories.length > 0 ? rawCategories : legacyCategory ? [legacyCategory] : [];
  const category = categories[0] ?? '';

  const audience = typeof record.audience === 'string' ? record.audience.slice(0, MAX_AUDIENCE_LENGTH) : '';
  const alternatives = typeof record.alternatives === 'string' ? record.alternatives.slice(0, MAX_ALTERNATIVES_LENGTH) : '';
  const slug = typeof record.slug === 'string' ? record.slug.slice(0, 100) : '';
  const launchComment =
    typeof record.launchComment === 'string' ? record.launchComment.slice(0, MAX_LAUNCH_COMMENT_LENGTH) : '';

  return {
    website,
    name,
    tagline,
    description,
    category,
    categories,
    pricing,
    technologies: normalizeTechnologyList(record.technologies),
    socialLinks: normalizeSocialLinks(record.socialLinks),
    platforms: normalizePlatformList(record.platforms),
    audience,
    alternatives,
    slug,
    launchComment,
    savedAt,
  };
}

export function parseWizardRecoveryState(value: unknown): WizardRecoveryState | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  if (typeof record.entered !== 'boolean') return null;
  if (record.step !== 1 && record.step !== 2 && record.step !== 3 && record.step !== 4) return null;
  if (typeof record.website !== 'string' || record.website.length > 2048) return null;
  if (typeof record.updatedAt !== 'string' || record.updatedAt.length > 64) return null;
  const rawInferred = record.inferred;
  const inferred: WizardInferredFields = {};
  if (rawInferred && typeof rawInferred === 'object') {
    const inf = rawInferred as Record<string, unknown>;
    if (typeof inf.name === 'boolean') inferred.name = inf.name;
    if (typeof inf.tagline === 'boolean') inferred.tagline = inf.tagline;
    if (typeof inf.description === 'boolean') inferred.description = inf.description;
    if (typeof inf.technologies === 'boolean') inferred.technologies = inf.technologies;
    if (typeof inf.socialLinks === 'boolean') inferred.socialLinks = inf.socialLinks;
    if (typeof inf.categories === 'boolean') inferred.categories = inf.categories;
    if (typeof inf.pricing === 'boolean') inferred.pricing = inf.pricing;
    if (typeof inf.pricingManual === 'boolean') inferred.pricingManual = inf.pricingManual;
    if (typeof inf.platforms === 'boolean') inferred.platforms = inf.platforms;
    if (typeof inf.audience === 'boolean') inferred.audience = inf.audience;
    if (typeof inf.alternatives === 'boolean') inferred.alternatives = inf.alternatives;
    if (typeof inf.slugManual === 'boolean') inferred.slugManual = inf.slugManual;
  }
  let preview: WizardPreviewMedia | null | undefined;
  if (record.preview && typeof record.preview === 'object') {
    const rawPreview = record.preview as Record<string, unknown>;
    const favicon =
      typeof rawPreview.favicon === 'string' && rawPreview.favicon.length <= 2048 && isPublicWebUrl(rawPreview.favicon)
        ? rawPreview.favicon
        : null;
    const ogImage =
      typeof rawPreview.ogImage === 'string' && rawPreview.ogImage.length <= 2048 && isPublicWebUrl(rawPreview.ogImage)
        ? rawPreview.ogImage
        : null;
    const screenshots = Array.isArray(rawPreview.screenshots)
      ? rawPreview.screenshots
          .filter((item): item is string => typeof item === 'string' && item.length <= 2048 && isPublicWebUrl(item))
          .slice(0, 4)
      : undefined;
    if (favicon || ogImage || (screenshots && screenshots.length > 0)) {
      preview = { favicon, ogImage, ...(screenshots && screenshots.length > 0 ? { screenshots } : {}) };
    }
  }
  const extractionSource: ExtractionSource | undefined =
    record.extractionSource === 'imported' ||
    record.extractionSource === 'manual' ||
    record.extractionSource === 'failed'
      ? record.extractionSource
      : undefined;

  const rawValidated = record.validatedSteps;
  const validatedSteps: ValidatedWizardSteps = {};
  if (rawValidated && typeof rawValidated === 'object') {
    const val = rawValidated as Record<string, unknown>;
    if (typeof val.product === 'boolean') validatedSteps.product = val.product;
    if (typeof val.details === 'boolean') validatedSteps.details = val.details;
  }
  const hasValidated = typeof validatedSteps.product === 'boolean' || typeof validatedSteps.details === 'boolean';

  return {
    entered: record.entered,
    step: record.step,
    website: record.website,
    inferred,
    ...(hasValidated ? { validatedSteps } : {}),
    ...(extractionSource ? { extractionSource } : {}),
    ...(preview ? { preview } : {}),
    ...(record.launchPlan === 'free' || record.launchPlan === 'premium' ? { launchPlan: record.launchPlan } : {}),
    ...(typeof record.preferredWeek === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(record.preferredWeek) ? { preferredWeek: record.preferredWeek } : {}),
    updatedAt: record.updatedAt,
  };
}
