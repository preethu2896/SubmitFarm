import { DRAFT_KEY, WIZARD_IMPORT_KEY, WIZARD_STATE_KEY, isPublicWebUrl, normalizeInputUrl, parseDraft, parseWizardRecoveryState } from '@/lib/drafts';
import { signInPath } from './navigation';

const HANDOFF_KEY = 'submitfarm:sign-in-draft:v1';
export const BEFORE_SIGN_OUT = 'submitfarm:before-sign-out';

export function wizardStorageKeys(accountScope?: string, website?: string) {
  const accountSuffix = accountScope ? `:account:${accountScope}` : '';
  const websiteSuffix = accountScope && website ? `:website:${encodeURIComponent(website)}` : '';
  const suffix = accountSuffix + websiteSuffix;
  return { draft: DRAFT_KEY + suffix, state: WIZARD_STATE_KEY + suffix, import: WIZARD_IMPORT_KEY + suffix };
}

export function clearWizardStorage(storage: Storage, accountScope?: string, website?: string): void {
  const keys = wizardStorageKeys(accountScope, website);
  storage.removeItem(keys.draft);
  storage.removeItem(keys.state);
  storage.removeItem(keys.import);
}

export function wizardSignInPath(local: Storage, tab: Storage, fallback: string): string {
  try {
    const guest = wizardStorageKeys();
    const draft = parseDraft(JSON.parse(local.getItem(guest.draft) ?? 'null'));
    const state = parseWizardRecoveryState(JSON.parse(local.getItem(guest.state) ?? 'null'));
    if (draft && state?.entered && draft.website === state.website && isPublicWebUrl(draft.website)) {
      tab.setItem(HANDOFF_KEY, JSON.stringify({ website: draft.website, updatedAt: state.updatedAt }));
      return signInPath(`/submit?url=${encodeURIComponent(draft.website)}`);
    }
  } catch {
    // Account sign-in is still available when storage is blocked.
  }
  return signInPath(fallback);
}

/** Transfer only the guest draft explicitly handed off from this tab. */
export function acceptWizardHandoff(local: Storage, tab: Storage, accountScope: string, website: string): string | undefined {
  const rawHandoff = tab.getItem(HANDOFF_KEY);
  if (!rawHandoff || !website) return;
  const handoff = JSON.parse(rawHandoff);
  if (!handoff || handoff.website !== normalizeInputUrl(website)) return;

  tab.removeItem(HANDOFF_KEY);
  const guest = wizardStorageKeys();
  const rawDraft = local.getItem(guest.draft);
  const rawState = local.getItem(guest.state);
  if (!rawDraft || !rawState) return;
  const draft = parseDraft(JSON.parse(rawDraft));
  const state = parseWizardRecoveryState(JSON.parse(rawState));
  if (!draft || !state?.entered || draft.website !== handoff.website || state.website !== handoff.website ||
      state.updatedAt !== handoff.updatedAt) return;

  const main = wizardStorageKeys(accountScope);
  const existing = parseWizardRecoveryState(JSON.parse(local.getItem(main.state) ?? 'null'));
  const storageWebsite = existing?.entered ? state.website : undefined;
  const account = wizardStorageKeys(accountScope, storageWebsite);
  local.setItem(account.draft, rawDraft);
  local.setItem(account.state, rawState);
  local.removeItem(account.import);
  clearWizardStorage(local);
  return storageWebsite;
}
