import { z } from 'zod';
import { socialLinksSchema } from '@/lib/account-drafts';
import { categories } from '@/lib/catalog';
import {
  isPublicWebUrl,
  MAX_ALTERNATIVES_LENGTH,
  MAX_CATEGORIES,
  MAX_LAUNCH_COMMENT_LENGTH,
  MAX_TECH_LENGTH,
  MAX_TECHNOLOGIES,
  PLATFORM_OPTIONS,
  PRICING_OPTIONS,
} from '@/lib/drafts';

export const PRODUCT_STATUSES = [
  'draft',
  'pending_review',
  'approved',
  'published',
  'rejected',
  'hidden',
] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const MODERATION_ACTIONS = [
  'submitted',
  'edited',
  'approved',
  'rejected',
  'hidden',
  'restored',
  'asset_approved',
  'asset_rejected',
  'report_resolved',
  'ownership_transferred',
] as const;
export type ModerationAction = (typeof MODERATION_ACTIONS)[number];

export const REPORT_REASONS = [
  'duplicate',
  'ownership_claim',
  'spam',
  'broken_link',
  'misleading',
  'other',
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export const REPORT_STATUSES = ['open', 'reviewing', 'resolved', 'dismissed'] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const reportInputSchema = z
  .object({
    productId: z.uuid(),
    reason: z.enum(REPORT_REASONS),
    details: z.string().trim().min(10).max(1500),
    evidenceUrl: z
      .string()
      .trim()
      .max(2048)
      .refine(val => val === '' || isPublicWebUrl(val), 'Invalid public HTTP or HTTPS URL')
      .optional(),
  })
  .strict();

export const adminProductEditSchema = z
  .object({
    name: z.string().trim().min(2).max(60),
    tagline: z.string().trim().min(5).max(120),
    description: z.string().trim().min(20).max(2000),
    websiteUrl: z.string().trim().max(2048).refine(isPublicWebUrl),
    category: z.string().refine(value => categories.some(category => category.slug === value)).optional(),
    categories: z
      .array(z.string().refine(value => categories.some(category => category.slug === value)))
      .min(1)
      .max(MAX_CATEGORIES)
      .optional(),
    pricing: z.enum(PRICING_OPTIONS),
    platform: z.string().trim().min(1).max(80).default('Web'),
    platforms: z.array(z.enum(PLATFORM_OPTIONS)).max(PLATFORM_OPTIONS.length).optional(),
    technologies: z.array(z.string().trim().min(1).max(MAX_TECH_LENGTH)).max(MAX_TECHNOLOGIES).optional(),
    socialLinks: socialLinksSchema.optional(),
    audience: z.string().trim().max(500).default(''),
    alternatives: z.string().trim().max(MAX_ALTERNATIVES_LENGTH).default(''),
    launchComment: z.string().trim().max(MAX_LAUNCH_COMMENT_LENGTH).default(''),
    features: z.array(z.string().trim().min(1).max(200)).max(20).default([]),
  })
  .strict()
  .refine(val => Boolean(val.category || (val.categories && val.categories.length > 0)), {
    message: 'At least one category is required.',
  });

export const adminModerationCommandSchema = z.discriminatedUnion('command', [
  z
    .object({
      command: z.literal('approve'),
      productId: z.uuid(),
      makerNote: z.string().trim().max(1000).optional(),
      internalNote: z.string().trim().max(2000).optional(),
      approvePendingAssets: z.boolean().optional(),
    })
    .strict(),
  z
    .object({
      command: z.literal('reject'),
      productId: z.uuid(),
      makerNote: z.string().trim().min(5).max(1000),
      internalNote: z.string().trim().max(2000).optional(),
    })
    .strict(),
  z
    .object({
      command: z.literal('hide'),
      productId: z.uuid(),
      makerNote: z.string().trim().max(1000).optional(),
      internalNote: z.string().trim().max(2000).optional(),
    })
    .strict(),
  z
    .object({
      command: z.literal('restore'),
      productId: z.uuid(),
      toStatus: z.enum(['pending_review', 'approved']).default('approved'),
      makerNote: z.string().trim().max(1000).optional(),
      internalNote: z.string().trim().max(2000).optional(),
    })
    .strict(),
  z
    .object({
      command: z.literal('edit'),
      productId: z.uuid(),
      data: adminProductEditSchema,
      makerNote: z.string().trim().max(1000).optional(),
      internalNote: z.string().trim().max(2000).optional(),
    })
    .strict(),
  z
    .object({
      command: z.literal('asset_status'),
      productId: z.uuid(),
      assetId: z.uuid(),
      assetStatus: z.enum(['approved', 'rejected']),
      makerNote: z.string().trim().max(1000).optional(),
      internalNote: z.string().trim().max(2000).optional(),
    })
    .strict(),
  z
    .object({
      command: z.literal('transfer_ownership'),
      productId: z.uuid(),
      targetProfileId: z.uuid(),
      makerNote: z.string().trim().max(1000).optional(),
      internalNote: z.string().trim().max(2000).optional(),
    })
    .strict(),
  z
    .object({
      command: z.literal('resolve_report'),
      reportId: z.uuid(),
      status: z.enum(['reviewing', 'resolved', 'dismissed']),
      resolutionNote: z.string().trim().max(1000).optional(),
      internalNote: z.string().trim().max(2000).optional(),
    })
    .strict(),
]);

export function isMissingModerationSetup(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  const msg = (error.message ?? '').toLowerCase();
  return (
    error.code === '42P01' ||
    error.code === '42703' ||
    error.code === 'PGRST205' ||
    error.code === 'PGRST204' ||
    msg.includes('moderation_events') ||
    msg.includes('moderation_internal_notes') ||
    msg.includes('product_reports') ||
    msg.includes('canonical_url') ||
    msg.includes('source_draft_id') ||
    msg.includes('social_links') ||
    msg.includes('product_launch_comments') ||
    msg.includes('launch_comment') ||
    msg.includes('submit_draft_product') ||
    msg.includes('finalize_draft_product_submission') ||
    msg.includes('resubmit_product_revision') ||
    msg.includes('admin_edit_product_revision') ||
    msg.includes('technologies') ||
    msg.includes('alternatives') ||
    msg.includes('platforms')
  );
}
