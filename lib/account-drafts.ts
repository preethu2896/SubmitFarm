import { z } from 'zod';
import { categories } from '@/lib/catalog';
import { isPublicWebUrl } from '@/lib/drafts';
export const accountDraftData = z.object({
  website: z.string().trim().max(2048).refine(isPublicWebUrl),
  name: z.string().trim().min(2).max(60),
  tagline: z.string().trim().min(5).max(120),
  description: z.string().trim().min(20).max(2000),
  category: z.string().refine(value => categories.some(category => category.slug === value)),
  pricing: z.enum(['Free', 'Freemium', 'Paid', 'Open source']),
}).strict();
export type AccountDraftData = z.infer<typeof accountDraftData>;
export type AccountDraft = { id: string; data: AccountDraftData; revision: number; updated_at: string };
