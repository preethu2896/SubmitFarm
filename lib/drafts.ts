export const DRAFT_KEY = 'submitfarm:product-draft:v1';
export const WIZARD_STATE_KEY = 'submitfarm:submit-wizard:v1';
export const WIZARD_IMPORT_KEY = 'submitfarm:wizard-import-key:v1';

export type WizardStep = 1 | 2 | 3 | 4;

export interface WizardInferredFields {
  name?: boolean;
  tagline?: boolean;
  description?: boolean;
}

export interface WizardRecoveryState {
  entered: boolean;
  step: WizardStep;
  website: string;
  inferred: WizardInferredFields;
  updatedAt: string;
}

export interface ProductDraft {
  website: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  pricing: string;
  savedAt: string;
}

export function normalizeInputUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}([:/].*)?$/i.test(trimmed)) return `https://${trimmed}`;
  return trimmed;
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
  }
  return {
    entered: record.entered,
    step: record.step,
    website: record.website,
    inferred,
    updatedAt: record.updatedAt,
  };
}

export function isPublicWebUrl(value: string): boolean {
  try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password; }
  catch { return false; }
}
