import { categories, products } from '@/lib/catalog';

export const INTERESTS_KEY = 'submitfarm:interests:v1';
export const NOTES_KEY = 'submitfarm:practice-notes:v1';
export const verdicts = [
  { value: 'easy_onboarding', label: 'Easy to get started' },
  { value: 'clear_value', label: 'The value is clear' },
  { value: 'pricing_needs_work', label: 'Pricing needs work' },
  { value: 'unclear_purpose', label: 'The purpose is unclear' },
  { value: 'found_bug', label: 'I found a problem' },
] as const;
export type Verdict = typeof verdicts[number]['value'];
export interface PracticeNote { id: string; slug: string; verdict: Verdict; comment: string; createdAt: string }
export const makerQuestions: Record<string, string> = {
  margin: 'Is it clear where you would create your first note?',
  patchwork: 'Can you tell how you would publish a release note?',
  framekit: 'Which part of this workspace would you try first?',
  'little-signal': 'Is it clear which website question this tool answers?',
  tinker: 'Would the suggested next step help you start a project?',
  postleaf: 'Could you explain who this publishing tool is for?',
};
export function parseInterests(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter((v): v is string => typeof v === 'string' && categories.some(c => c.slug === v)))].slice(0, categories.length) : [];
}
export function parsePracticeNotes(value: unknown): PracticeNote[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is PracticeNote => {
    if (!item || typeof item !== 'object') return false;
    const n = item as Record<string, unknown>;
    return typeof n.id === 'string' && n.id.length <= 100 && typeof n.slug === 'string' && products.some(p => p.slug === n.slug) && verdicts.some(v => v.value === n.verdict) && typeof n.comment === 'string' && n.comment.length <= 800 && typeof n.createdAt === 'string' && Number.isFinite(Date.parse(n.createdAt));
  }).slice(0, 50);
}
