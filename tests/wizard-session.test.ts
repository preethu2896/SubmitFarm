import { describe, expect, it } from 'vitest';
import { acceptWizardHandoff, wizardSignInPath, wizardStorageKeys } from '@/lib/auth/wizard-session';
import { parseWizardRecoveryState } from '@/lib/drafts';

function memoryStorage(): Storage {
  const items = new Map<string, string>();
  return {
    get length() { return items.size; },
    key: index => [...items.keys()][index] ?? null,
    getItem: key => items.get(key) ?? null,
    setItem: (key, value) => { items.set(key, value); },
    removeItem: key => { items.delete(key); },
    clear: () => items.clear(),
  };
}

const website = 'https://example.org/';
function writeDraft(storage: Storage, scope?: string, url = website) {
  const keys = wizardStorageKeys(scope);
  storage.setItem(keys.draft, JSON.stringify({ website: url, name: 'Private draft', tagline: '', description: '', pricing: 'Free', savedAt: '2026-12-10' }));
  storage.setItem(keys.state, JSON.stringify({
    entered: true, step: 4, website: url, inferred: {},
    launchPlan: 'premium', preferredWeek: '2027-01-04', updatedAt: '2026-12-10T10:00:00Z',
  }));
}

describe('wizard sign-in handoff', () => {
  it('transfers the exact step and plan only into the account that completed sign-in', () => {
    const local = memoryStorage();
    const tab = memoryStorage();
    writeDraft(local);
    const path = new URL(wizardSignInPath(local, tab, '/submit'), website);
    expect(path.searchParams.get('returnTo')).toBe('/submit?url=https%3A%2F%2Fexample.org%2F');

    acceptWizardHandoff(local, memoryStorage(), 'other-account', website);
    expect(local.getItem(wizardStorageKeys('other-account').draft)).toBeNull();
    acceptWizardHandoff(local, tab, 'owner-account', website);

    const owner = wizardStorageKeys('owner-account');
    expect(parseWizardRecoveryState(JSON.parse(local.getItem(owner.state)!))).toMatchObject({
      step: 4, launchPlan: 'premium', preferredWeek: '2027-01-04',
    });
    expect(local.getItem(wizardStorageKeys().draft)).toBeNull();
    acceptWizardHandoff(local, tab, 'other-account', website);
    expect(local.getItem(wizardStorageKeys('other-account').draft)).toBeNull();
  });

  it('keeps an existing account browser draft when a second draft arrives', () => {
    const local = memoryStorage();
    const tab = memoryStorage();
    writeDraft(local, 'owner-account', 'https://another.example/');
    writeDraft(local);
    wizardSignInPath(local, tab, '/submit');

    const storageWebsite = acceptWizardHandoff(local, tab, 'owner-account', website);
    expect(storageWebsite).toBe(website);
    expect(local.getItem(wizardStorageKeys('owner-account').draft)).toContain('another.example');
    expect(local.getItem(wizardStorageKeys('owner-account', website).draft)).toContain(website);
  });
});
