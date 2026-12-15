import { z } from 'zod';
import { categories } from '@/lib/catalog';
import { isPublicWebUrl, normalizeInputUrl, PRICING_OPTIONS } from '@/lib/drafts';
import { directoryOffers } from '@/lib/offers';
import type { ScrapedMetadata } from '@/lib/scraper/extract';

export const campaignPackage = z.enum(directoryOffers.map(offer => offer.id));
export type CampaignPackage = z.infer<typeof campaignPackage>;

export function campaignProductPath(packageId: CampaignPackage): string {
  return `/submit-to-directories/prepare?package=${packageId}`;
}

export function campaignMatchPath(id: string): string {
  return `/submit-to-directories/match?product=${encodeURIComponent(id)}`;
}

export const campaignWebsite = z.string().trim().max(2048)
  .transform(normalizeInputUrl)
  .refine(value => value.length <= 2048 && isPublicWebUrl(value), 'Enter a valid HTTP or HTTPS website.');

const optionalUrl = z.union([z.literal(''), campaignWebsite]);
const category = z.string().refine(value => value === '' || categories.some(item => item.slug === value));
const pricing = z.union([z.literal(''), z.enum(PRICING_OPTIONS)]);

export const campaignProductData = z.object({
  website: campaignWebsite,
  name: z.string().trim().min(1).max(60),
  tagline: z.string().trim().max(120),
  description: z.string().trim().min(1).max(2000),
  category,
  pricing,
  audience: z.string().trim().max(500),
  logoUrl: optionalUrl,
  coverUrl: optionalUrl,
}).strict();

export type CampaignProductData = z.infer<typeof campaignProductData>;
export type CampaignProduct = {
  id: string;
  source_product_id: string | null;
  package_id: CampaignPackage;
  data: CampaignProductData;
  revision: number;
};
export type OwnedCampaignSource = { id: string; data: CampaignProductData };

export const campaignProductSave = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('create'), id: z.uuid(), packageId: campaignPackage,
    sourceId: z.uuid().nullable(), data: campaignProductData,
  }).strict(),
  z.object({
    action: z.literal('update'), id: z.uuid(), revision: z.number().int().positive(),
    packageId: campaignPackage, data: campaignProductData,
  }).strict(),
]);

type ImportDetails = Partial<Pick<ScrapedMetadata, 'title' | 'tagline' | 'description' | 'categories' |
  'pricing' | 'logo' | 'favicon' | 'ogImage' | 'screenshots' | 'audience'>>;

export function campaignDataFromImport(website: string, imported: ImportDetails = {}): CampaignProductData {
  const text = (value: string | null | undefined, limit: number) =>
    typeof value === 'string' ? value.slice(0, limit).trim() : '';
  const image = (...urls: (string | null | undefined)[]) =>
    urls.find(value => typeof value === 'string' && value.length <= 2048 && isPublicWebUrl(value)) ?? '';

  return {
    website,
    name: text(imported.title, 60),
    tagline: text(imported.tagline, 120),
    description: text(imported.description, 2000),
    category: imported.categories?.find(value => value && category.safeParse(value).success) ?? '',
    pricing: z.enum(PRICING_OPTIONS).safeParse(imported.pricing).data ?? '',
    audience: text(imported.audience, 500),
    logoUrl: image(imported.logo, imported.favicon),
    coverUrl: image(imported.ogImage, imported.screenshots?.[0]),
  };
}
