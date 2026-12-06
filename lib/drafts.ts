export const DRAFT_KEY = 'submitfarm:product-draft:v1';
export interface ProductDraft {
  website: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  pricing: string;
  savedAt: string;
}
export function parseDraft(value: unknown): ProductDraft | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  const keys: (keyof ProductDraft)[] = ['website', 'name', 'tagline', 'description', 'category', 'pricing', 'savedAt'];
  if (!keys.every(key => typeof record[key] === 'string')) return null;
  const draft = record as unknown as ProductDraft;
  if (draft.name.length > 60 || draft.tagline.length > 120 || draft.description.length > 2000 || draft.website.length > 2048) return null;
  return draft;
}
export function isPublicWebUrl(value: string): boolean {
  try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password; }
  catch { return false; }
}
