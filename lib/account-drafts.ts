import { z } from 'zod';
import { categories } from '@/lib/catalog';
import {
  isPublicWebUrl,
  MAX_ALTERNATIVES_LENGTH,
  MAX_AUDIENCE_LENGTH,
  MAX_CATEGORIES,
  MAX_LAUNCH_COMMENT_LENGTH,
  MAX_SOCIAL_URL_LENGTH,
  MAX_TECH_LENGTH,
  MAX_TECHNOLOGIES,
  normalizeInputUrl,
  PLATFORM_OPTIONS,
  PRICING_OPTIONS,
  SOCIAL_PLATFORM_CONFIG,
  validateSocialUrl,
  type SocialPlatformKey,
} from '@/lib/drafts';
import { validateProductSlug } from '@/lib/products/canonical-url';

const validCategorySlug = (value: string): boolean => categories.some(category => category.slug === value);

function socialUrlField(key: SocialPlatformKey, label: string) {
  return z
    .string()
    .trim()
    .max(MAX_SOCIAL_URL_LENGTH)
    .transform(val => (val ? normalizeInputUrl(val) : ''))
    .refine(val => !val || validateSocialUrl(key, val) === null, {
      message: `Invalid ${label} URL`,
    })
    .optional();
}

export const socialLinksSchema = z
  .object({
    github: socialUrlField('github', 'GitHub'),
    x: socialUrlField('x', 'X'),
    threads: socialUrlField('threads', 'Threads'),
    instagram: socialUrlField('instagram', 'Instagram'),
    facebook: socialUrlField('facebook', 'Facebook'),
    reddit: socialUrlField('reddit', 'Reddit'),
  })
  .strict();

export const accountDraftData = z
  .object({
    website: z.string().trim().max(2048).refine(isPublicWebUrl),
    name: z.string().trim().min(2).max(60),
    tagline: z.string().trim().min(5).max(120),
    description: z.string().trim().min(20).max(2000),
    category: z.string().refine(validCategorySlug).optional(),
    categories: z.array(z.string().refine(validCategorySlug)).min(1).max(MAX_CATEGORIES).optional(),
    pricing: z.enum(PRICING_OPTIONS),
    technologies: z.array(z.string().trim().min(1).max(MAX_TECH_LENGTH)).max(MAX_TECHNOLOGIES).optional(),
    socialLinks: socialLinksSchema.optional(),
    platforms: z.array(z.enum(PLATFORM_OPTIONS)).max(PLATFORM_OPTIONS.length).optional(),
    audience: z.string().trim().max(MAX_AUDIENCE_LENGTH).optional(),
    alternatives: z.string().trim().max(MAX_ALTERNATIVES_LENGTH).optional(),
    slug: z
      .string()
      .trim()
      .max(100)
      .refine(val => val === '' || validateProductSlug(val).valid, {
        message: 'Invalid or reserved page address slug',
      })
      .optional(),
    launchComment: z.string().trim().max(MAX_LAUNCH_COMMENT_LENGTH).optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (!value.category && (!value.categories || value.categories.length === 0)) {
      ctx.addIssue({
        code: 'custom',
        path: ['categories'],
        message: 'Choose between 1 and 3 categories.',
      });
    }
    if (value.categories && new Set(value.categories).size !== value.categories.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['categories'],
        message: 'Duplicate categories are not allowed.',
      });
    }
    if (value.technologies) {
      const lower = value.technologies.map(t => t.toLowerCase());
      if (new Set(lower).size !== lower.length) {
        ctx.addIssue({
          code: 'custom',
          path: ['technologies'],
          message: 'Duplicate technologies are not allowed.',
        });
      }
    }
    if (value.platforms && new Set(value.platforms).size !== value.platforms.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['platforms'],
        message: 'Duplicate platforms are not allowed.',
      });
    }
    if (Buffer.byteLength(JSON.stringify(value), 'utf8') > 31000) {
      ctx.addIssue({
        code: 'custom',
        message: 'Draft size exceeds storage limit; shorten long fields slightly.',
      });
    }
  });

export type AccountDraftDataInput = z.infer<typeof accountDraftData>;

export interface AccountDraftData {
  website: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  categories?: string[];
  pricing: (typeof PRICING_OPTIONS)[number];
  technologies?: string[];
  socialLinks?: Partial<Record<SocialPlatformKey, string>>;
  platforms?: (typeof PLATFORM_OPTIONS)[number][];
  audience?: string;
  alternatives?: string;
  slug?: string;
  launchComment?: string;
}

export type AccountDraft = { id: string; data: AccountDraftData; revision: number; updated_at: string };

/** Normalizes both legacy single-category drafts and full Page 02 drafts cleanly. */
export function normalizeAccountDraftData(input: AccountDraftDataInput): AccountDraftData {
  const categoryList = input.categories?.length
    ? Array.from(new Set(input.categories)).slice(0, MAX_CATEGORIES)
    : input.category
      ? [input.category]
      : ['productivity'];

  const cleanSocials: Partial<Record<SocialPlatformKey, string>> = {};
  if (input.socialLinks) {
    for (const cfg of SOCIAL_PLATFORM_CONFIG) {
      const val = input.socialLinks[cfg.key]?.trim();
      if (val) cleanSocials[cfg.key] = val;
    }
  }

  const out: AccountDraftData = {
    website: input.website,
    name: input.name,
    tagline: input.tagline,
    description: input.description,
    category: categoryList[0],
    pricing: input.pricing,
  };

  if (categoryList.length > 1 || input.categories) out.categories = categoryList;
  if (input.technologies && input.technologies.length > 0) out.technologies = input.technologies;
  if (Object.keys(cleanSocials).length > 0) out.socialLinks = cleanSocials;
  if (input.platforms && input.platforms.length > 0) out.platforms = input.platforms;
  if (input.audience && input.audience.trim().length > 0) out.audience = input.audience.trim();
  if (input.alternatives && input.alternatives.trim().length > 0) out.alternatives = input.alternatives.trim();
  if (input.slug && input.slug.trim().length > 0) out.slug = input.slug.trim().toLowerCase();
  if (input.launchComment && input.launchComment.trim().length > 0) out.launchComment = input.launchComment.trim();

  return out;
}
