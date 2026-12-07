'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  FileText,
  Globe,
  LoaderCircle,
  RotateCcw,
  Save,
  Send,
  Trash2,
} from 'lucide-react';
import { categories } from '@/lib/catalog';
import {
  DRAFT_KEY,
  WIZARD_IMPORT_KEY,
  WIZARD_STATE_KEY,
  isPublicWebUrl,
  normalizeInputUrl,
  parseDraft,
  parseWizardRecoveryState,
  type ProductDraft,
  type WizardInferredFields,
  type WizardStep,
} from '@/lib/drafts';
import type { AccountDraft } from '@/lib/account-drafts';
import { DraftAssets } from '@/components/draft-assets';

interface ScrapePreview {
  favicon: string | null;
  ogImage: string | null;
}

export interface ProductDraftFormProps {
  initialWebsite?: string;
  account?: boolean;
  initialDraft?: AccountDraft;
  existingDrafts?: AccountDraft[];
  draftsLoadError?: boolean;
}

const STEPS: readonly { num: WizardStep; label: string }[] = [
  { num: 1, label: 'Website' },
  { num: 2, label: 'Product' },
  { num: 3, label: 'Details' },
  { num: 4, label: 'Launch' },
];

const emptyDraft: ProductDraft = {
  website: '',
  name: '',
  tagline: '',
  description: '',
  category: 'productivity',
  pricing: 'Free',
  savedAt: '',
};

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function draftMatchesCloud(draft: ProductDraft, cloud: AccountDraft): boolean {
  return (
    normalizeInputUrl(draft.website) === cloud.data.website &&
    draft.name.trim() === cloud.data.name &&
    draft.tagline.trim() === cloud.data.tagline &&
    draft.description.trim() === cloud.data.description &&
    draft.category === cloud.data.category &&
    draft.pricing === cloud.data.pricing
  );
}

export function ProductDraftForm({
  initialWebsite = '',
  account = false,
  initialDraft,
  existingDrafts = [],
  draftsLoadError = false,
}: ProductDraftFormProps): React.JSX.Element {
  const normalizedInitial = normalizeInputUrl(initialWebsite);

  const [entered, setEntered] = useState<boolean>(() => Boolean(initialDraft || normalizedInitial));
  const [step, setStep] = useState<WizardStep>(1);
  const [entryUrl, setEntryUrl] = useState<string>(normalizedInitial);
  const [entryError, setEntryError] = useState<string>('');
  const [legacyBrowserDraft, setLegacyBrowserDraft] = useState<ProductDraft | null>(null);

  const [cloud, setCloud] = useState<AccountDraft | undefined>(initialDraft);
  const [draft, setDraft] = useState<ProductDraft>(() =>
    initialDraft
      ? { ...initialDraft.data, savedAt: initialDraft.updated_at }
      : { ...emptyDraft, website: normalizedInitial },
  );
  const [inferred, setInferred] = useState<WizardInferredFields>({});
  const [preview, setPreview] = useState<ScrapePreview | null>(null);

  const [scraping, setScraping] = useState(false);
  const [scrapeMessage, setScrapeMessage] = useState('');
  const [scrapeError, setScrapeError] = useState(false);

  const [stepError, setStepError] = useState('');
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusError, setStatusError] = useState(false);
  const [submittedState, setSubmittedState] = useState<{ status: string; slug: string } | null>(null);
  const [duplicateConflict, setDuplicateConflict] = useState<{ id: string; name: string; canonicalUrl: string | null } | null>(
    null,
  );
  const [recoveryReady, setRecoveryReady] = useState<boolean>(Boolean(initialDraft));

  const scrapeSeqRef = useRef(0);
  const inFlightUrlRef = useRef<string | null>(null);
  const autoScrapedRef = useRef(false);

  const persistBrowserPreparation = useCallback(
    (nextDraft: ProductDraft, nextStep: WizardStep, nextEntered: boolean, nextInferred: WizardInferredFields): void => {
      if (initialDraft || !nextEntered) return;
      try {
        const nowIso = new Date().toISOString();
        const storedDraft: ProductDraft = { ...nextDraft, savedAt: nextDraft.savedAt || nowIso };
        localStorage.setItem(DRAFT_KEY, JSON.stringify(storedDraft));
        localStorage.setItem(
          WIZARD_STATE_KEY,
          JSON.stringify({
            entered: true,
            step: nextStep,
            website: nextDraft.website,
            inferred: nextInferred,
            updatedAt: nowIso,
          }),
        );
      } catch {
        // Browser storage unavailable; in-memory state remains usable.
      }
    },
    [initialDraft],
  );

  const clearBrowserPreparation = useCallback((): void => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      const parsed = raw ? parseDraft(JSON.parse(raw)) : null;
      if (parsed?.savedAt) {
        localStorage.removeItem(`submitfarm:draft-import-key:${parsed.savedAt}`);
      }
      localStorage.removeItem(DRAFT_KEY);
      localStorage.removeItem(WIZARD_STATE_KEY);
      localStorage.removeItem(WIZARD_IMPORT_KEY);
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const fetchMetadata = useCallback(async (rawUrl: string): Promise<void> => {
    const candidate = normalizeInputUrl(rawUrl);
    if (!isPublicWebUrl(candidate)) {
      setScrapeError(true);
      setScrapeMessage('Enter a valid public HTTP or HTTPS website URL, or fill in the details manually.');
      return;
    }
    if (inFlightUrlRef.current === candidate) {
      return;
    }

    const attempt = ++scrapeSeqRef.current;
    inFlightUrlRef.current = candidate;
    setScraping(true);
    setScrapeError(false);
    setScrapeMessage('Reading public website metadata (5-second safe budget)…');
    setDraft(current => ({ ...current, website: candidate }));

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: candidate }),
        signal: controller.signal,
      });
      const result = await response.json().catch(() => ({}));
      if (attempt !== scrapeSeqRef.current) return;

      if (!response.ok) {
        throw new Error(
          result.message || 'Could not fetch metadata from that website. Enter details manually or retry.',
        );
      }

      let extractedAny = false;
      const nextInferred: WizardInferredFields = { ...inferred };
      setDraft(current => {
        const nextName = current.name.trim() ? current.name : result.title || '';
        const nextTagline = current.tagline.trim() ? current.tagline : result.tagline || '';
        const nextDescription = current.description.trim() ? current.description : result.description || '';
        if (!current.name.trim() && result.title) nextInferred.name = true;
        if (!current.tagline.trim() && result.tagline) nextInferred.tagline = true;
        if (!current.description.trim() && result.description) nextInferred.description = true;
        extractedAny = Boolean(result.title || result.tagline || result.description);
        return {
          ...current,
          website: candidate,
          name: nextName,
          tagline: nextTagline,
          description: nextDescription,
        };
      });
      setInferred(nextInferred);
      setPreview(
        result.favicon || result.ogImage ? { favicon: result.favicon ?? null, ogImage: result.ogImage ?? null } : null,
      );
      setScrapeMessage(
        extractedAny
          ? 'Website metadata loaded. Review and edit any prefilled fields below.'
          : 'No title or description metadata tags were found. Enter your details manually below.',
      );
    } catch (failure) {
      if (attempt !== scrapeSeqRef.current) return;
      setScrapeError(true);
      if (failure instanceof Error && failure.name === 'AbortError') {
        setScrapeMessage('Metadata fetch timed out; enter details manually or retry.');
      } else {
        setScrapeMessage(
          failure instanceof Error
            ? failure.message
            : 'Metadata could not be loaded; enter details manually or retry.',
        );
      }
    } finally {
      clearTimeout(timeoutId);
      if (attempt === scrapeSeqRef.current) {
        inFlightUrlRef.current = null;
        setScraping(false);
      }
    }
  }, [inferred]);

  // Recover browser preparation on mount/refresh (never mixes into editing an existing account draft).
  useEffect(() => {
    if (initialDraft) {
      setRecoveryReady(true);
      return;
    }
    try {
      const rawDraft = localStorage.getItem(DRAFT_KEY);
      const parsedDraft = rawDraft ? parseDraft(JSON.parse(rawDraft)) : null;
      const rawWizard = localStorage.getItem(WIZARD_STATE_KEY);
      const parsedWizard = rawWizard ? parseWizardRecoveryState(JSON.parse(rawWizard)) : null;

      if (normalizedInitial) {
        const matchesSaved =
          parsedDraft &&
          (normalizeInputUrl(parsedDraft.website) === normalizedInitial ||
            (parsedWizard && normalizeInputUrl(parsedWizard.website) === normalizedInitial));

        if (matchesSaved && parsedWizard?.entered) {
          setDraft(parsedDraft);
          setStep(parsedWizard.step);
          setInferred(parsedWizard.inferred);
          setEntered(true);
          setStatusMessage('Restored your browser preparation from this device.');
          autoScrapedRef.current = true;
        } else {
          setEntered(true);
          setStep(1);
          setDraft({ ...emptyDraft, website: normalizedInitial });
        }
      } else if (parsedWizard?.entered && parsedDraft) {
        setDraft(parsedDraft);
        setStep(parsedWizard.step);
        setInferred(parsedWizard.inferred);
        setEntered(true);
        setStatusMessage('Restored your browser preparation from this device.');
      } else if (parsedDraft) {
        setLegacyBrowserDraft(parsedDraft);
      }
    } catch {
      // Browser storage unavailable; continue cleanly.
    } finally {
      setRecoveryReady(true);
    }
  }, [initialDraft, normalizedInitial]);

  // Trigger initial metadata fetch when arriving from ?url=... for a fresh preparation.
  useEffect(() => {
    if (!recoveryReady || initialDraft || !normalizedInitial || autoScrapedRef.current) return;
    autoScrapedRef.current = true;
    void fetchMetadata(normalizedInitial);
  }, [recoveryReady, initialDraft, normalizedInitial, fetchMetadata]);

  // Automatically save browser preparation when inside the new-product wizard.
  useEffect(() => {
    if (!recoveryReady || initialDraft || !entered) return;
    persistBrowserPreparation(draft, step, entered, inferred);
  }, [recoveryReady, initialDraft, entered, draft, step, inferred, persistBrowserPreparation]);

  function updateField<K extends keyof ProductDraft>(key: K, value: ProductDraft[K]): void {
    setDraft(current => ({ ...current, [key]: value }));
    if (key === 'name' || key === 'tagline' || key === 'description') {
      setInferred(current => ({ ...current, [key]: false }));
    }
    setStepError('');
    setStatusError(false);
    if (statusMessage) setStatusMessage('');
  }

  function validateStep(targetStep: WizardStep): string | null {
    if (targetStep === 1) {
      const normalized = normalizeInputUrl(draft.website);
      if (!isPublicWebUrl(normalized)) {
        return 'Enter a valid public HTTP or HTTPS website URL without embedded credentials.';
      }
      if (draft.name.trim().length < 2 || draft.name.trim().length > 60) {
        return 'Enter a product name between 2 and 60 characters.';
      }
      return null;
    }
    if (targetStep === 2) {
      if (draft.tagline.trim().length < 5 || draft.tagline.trim().length > 120) {
        return 'Enter a tagline between 5 and 120 characters.';
      }
      if (draft.description.trim().length < 20 || draft.description.trim().length > 2000) {
        return 'Enter a product description between 20 and 2000 characters.';
      }
      return null;
    }
    if (targetStep === 3) {
      if (!categories.some(c => c.slug === draft.category)) {
        return 'Choose a valid product category.';
      }
      if (!['Free', 'Freemium', 'Paid', 'Open source'].includes(draft.pricing)) {
        return 'Choose a valid pricing model.';
      }
      return null;
    }
    return null;
  }

  function handleEntrySubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setEntryError('');
    const candidate = normalizeInputUrl(entryUrl);
    if (!isPublicWebUrl(candidate)) {
      setEntryError('Enter a valid public HTTP or HTTPS website URL (for example, https://yourproduct.com).');
      return;
    }
    setDraft({ ...emptyDraft, website: candidate });
    setInferred({});
    setPreview(null);
    setCloud(undefined);
    setSubmittedState(null);
    setDuplicateConflict(null);
    setStatusMessage('');
    setStepError('');
    setStep(1);
    setEntered(true);
    autoScrapedRef.current = true;
    void fetchMetadata(candidate);
  }

  function resumeLegacyDraft(): void {
    if (!legacyBrowserDraft) return;
    setDraft(legacyBrowserDraft);
    setInferred({});
    setLegacyBrowserDraft(null);
    setStep(1);
    setEntered(true);
    setStatusMessage('Restored your browser preparation from this device.');
  }

  function startNewProduct(): void {
    scrapeSeqRef.current += 1;
    inFlightUrlRef.current = null;
    setScraping(false);
    setScrapeMessage('');
    setScrapeError(false);
    clearBrowserPreparation();
    setDraft(emptyDraft);
    setEntryUrl('');
    setEntryError('');
    setInferred({});
    setPreview(null);
    setCloud(undefined);
    setSubmittedState(null);
    setDuplicateConflict(null);
    setStatusMessage('');
    setStatusError(false);
    setStepError('');
    setLegacyBrowserDraft(null);
    setStep(1);
    setEntered(false);
  }

  function goToStep(target: WizardStep): void {
    if (target <= step) {
      setStepError('');
      setStep(target);
      return;
    }
    for (let check = 1 as WizardStep; check < target; check = (check + 1) as WizardStep) {
      const err = validateStep(check);
      if (err) {
        setStep(check);
        setStepError(err);
        return;
      }
    }
    if (step === 1) {
      const normalized = normalizeInputUrl(draft.website);
      if (normalized !== draft.website) {
        setDraft(current => ({ ...current, website: normalized }));
      }
    }
    setStepError('');
    setStep(target);
  }

  async function saveAccountDraft(): Promise<AccountDraft | null> {
    if (!account || busy) return null;
    for (const s of [1, 2, 3] as const) {
      const err = validateStep(s);
      if (err) {
        setStep(s);
        setStepError(err);
        return null;
      }
    }

    setBusy(true);
    setStatusError(false);
    setStatusMessage('');
    try {
      const normalizedWebsite = normalizeInputUrl(draft.website);
      const payloadData = {
        website: normalizedWebsite,
        name: draft.name.trim(),
        tagline: draft.tagline.trim(),
        description: draft.description.trim(),
        category: draft.category,
        pricing: draft.pricing as 'Free' | 'Freemium' | 'Paid' | 'Open source',
      };

      let body: Record<string, unknown>;
      if (cloud) {
        body = { id: cloud.id, revision: cloud.revision, data: payloadData };
      } else {
        let importKey: string | null = null;
        try {
          importKey = localStorage.getItem(WIZARD_IMPORT_KEY);
          if (!importKey || !UUID_PATTERN.test(importKey)) {
            importKey = crypto.randomUUID();
            localStorage.setItem(WIZARD_IMPORT_KEY, importKey);
          }
        } catch {
          importKey = crypto.randomUUID();
        }
        body = { data: payloadData, importKey };
      }

      const response = await fetch('/api/account/drafts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          response.status === 409
            ? result.error === 'IMPORT_RETRY'
              ? 'Account save hit a concurrent import conflict. Please retry.'
              : 'This draft changed in another tab. Reload before saving; copy your edits first.'
            : result.error === 'ORIGIN_REJECTED'
              ? 'The app address does not match this request. Open the configured app address and retry.'
              : result.error === 'SIGN_IN_REQUIRED'
                ? 'Your session needs refreshing. Sign in again; your browser preparation is preserved.'
                : result.error === 'INVALID_DRAFT'
                  ? 'Check all product details before saving.'
                  : 'Account draft could not be saved. Your preparation is still preserved.',
        );
      }

      const savedDraft = result.draft as AccountDraft;
      setCloud(savedDraft);
      setDraft({ ...savedDraft.data, savedAt: savedDraft.updated_at });
      setStatusMessage(
        result.alreadyImported
          ? 'This preparation was already saved to your account. Changes remain private.'
          : 'Saved privately to your account. Nothing has been submitted or published.',
      );
      return savedDraft;
    } catch (failure) {
      setStatusError(true);
      setStatusMessage(
        failure instanceof Error ? failure.message : 'Account draft could not be saved. Your preparation is preserved.',
      );
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function submitForReview(): Promise<void> {
    if (!account || !cloud || busy) return;
    if (!draftMatchesCloud(draft, cloud)) {
      setStatusError(true);
      setStatusMessage('Save your latest edits to your account draft before submitting for review.');
      return;
    }

    setBusy(true);
    setStatusError(false);
    setDuplicateConflict(null);
    setStatusMessage('');
    try {
      const response = await fetch('/api/account/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draftId: cloud.id }),
      });
      const result = await response.json().catch(() => ({}));
      if (response.status === 503 && result.error === 'MODERATION_NOT_CONFIGURED') {
        throw new Error('Moderation database tables are not enabled yet. Your account draft is safely stored.');
      }
      if (response.status === 409 && result.error === 'DUPLICATE_URL') {
        if (result.existingProduct) {
          setDuplicateConflict(result.existingProduct);
        }
        throw new Error(
          result.message ||
            'Another active listing already uses this website URL. Open your dashboard to report a duplicate or ownership claim.',
        );
      }
      if (!response.ok) {
        throw new Error(result.message || 'Could not submit draft for moderation review.');
      }
      setSubmittedState({ status: result.product?.status ?? 'pending_review', slug: result.product?.slug ?? '' });
      setStatusMessage(
        `“${cloud.data.name}” was submitted for moderation review. Approval never automatically publishes a product.`,
      );
    } catch (failure) {
      setStatusError(true);
      setStatusMessage(failure instanceof Error ? failure.message : 'Could not submit draft for moderation review.');
    } finally {
      setBusy(false);
    }
  }

  const normalizedWebsiteForReturn = normalizeInputUrl(draft.website);
  const signInReturnUrl = isPublicWebUrl(normalizedWebsiteForReturn)
    ? `/submit?url=${encodeURIComponent(normalizedWebsiteForReturn)}`
    : '/submit';
  const isDirtyCloud = Boolean(cloud && !draftMatchesCloud(draft, cloud));
  const completenessErrors = [validateStep(1), validateStep(2), validateStep(3)];
  const allComplete = completenessErrors.every(item => item === null);
  const categoryName = categories.find(c => c.slug === draft.category)?.name ?? draft.category;

  // Initial URL-only entry screen
  if (!entered && !initialDraft) {
    return (
      <div className="wizard-entry-wrap">
        <section className="wizard-entry-card" aria-labelledby="wizard-entry-heading">
          <h2 id="wizard-entry-heading">Start with your product website</h2>
          <p className="field-help">
            Enter your public URL to extract available title and description metadata, then step through the four-stage
            preparation flow.
          </p>
          <form onSubmit={handleEntrySubmit} className="wizard-entry-form" noValidate>
            <label className="form-field">
              Product website URL
              <div className="scrape-input-row">
                <Globe size={16} aria-hidden="true" />
                <input
                  type="text"
                  inputMode="url"
                  name="entryUrl"
                  placeholder="https://yourproduct.com"
                  maxLength={2048}
                  value={entryUrl}
                  onChange={e => {
                    setEntryUrl(e.target.value);
                    if (entryError) setEntryError('');
                  }}
                />
                <button type="submit" className="button button-small">
                  Prepare product
                </button>
              </div>
            </label>
            {entryError && (
              <p className="form-status error" role="alert">
                {entryError}
              </p>
            )}
          </form>
          {legacyBrowserDraft && (
            <div className="wizard-resume-bar">
              <span>
                Unsaved browser preparation found: <strong>{legacyBrowserDraft.name || legacyBrowserDraft.website}</strong>
              </span>
              <button type="button" className="button button-small button-secondary" onClick={resumeLegacyDraft}>
                Resume browser preparation
              </button>
            </div>
          )}
        </section>

        {account && draftsLoadError && (
          <div className="notice-box">
            <p>
              Could not load your saved account drafts right now. You can still start a new product above or open your{' '}
              <Link href="/dashboard" className="quiet-link">
                dashboard
              </Link>
              .
            </p>
          </div>
        )}

        {account && !draftsLoadError && existingDrafts.length > 0 && (
          <section className="wizard-existing-drafts" aria-labelledby="existing-drafts-heading">
            <div className="moderation-card-head">
              <div>
                <h2 id="existing-drafts-heading">Continue an existing account draft</h2>
                <p className="field-help">
                  Choose a saved draft from your account, or start a new product above. Nothing is opened automatically.
                </p>
              </div>
              <Link href="/dashboard" className="quiet-link">
                Manage all drafts in dashboard <ArrowUpRight size={14} />
              </Link>
            </div>
            <div className="account-drafts-list">
              {existingDrafts.slice(0, 4).map(item => (
                <article className="reference-card moderation-card" key={item.id}>
                  <div className="moderation-card-head">
                    <div>
                      <h3>{item.data.name}</h3>
                      <p className="field-help">
                        {item.data.website} · Updated {new Date(item.updated_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Link href={`/submit?draft=${item.id}`} className="button button-small button-secondary">
                      Continue draft
                    </Link>
                  </div>
                  <p>{item.data.tagline}</p>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="form-layout">
      <div className="product-form-column">
        <div className="wizard-topbar">
          <nav className="wizard-steps" aria-label="Launch preparation steps">
            {STEPS.map(item => {
              const active = step === item.num;
              const complete = item.num < 4 ? validateStep(item.num) === null : allComplete;
              return (
                <button
                  key={item.num}
                  type="button"
                  className={`wizard-step-tab ${active ? 'is-active' : ''} ${complete ? 'is-complete' : ''}`}
                  aria-current={active ? 'step' : undefined}
                  onClick={() => goToStep(item.num)}
                >
                  <span className="wizard-step-num">{item.num}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
          {!initialDraft && (
            <button type="button" className="quiet-link" onClick={startNewProduct}>
              <RotateCcw size={13} /> Start new product
            </button>
          )}
        </div>

        {step === 1 && (
          <section className="wizard-panel" aria-labelledby="wizard-step-1-heading">
            <div className="wizard-panel-head">
              <span className="page-context">Step 1 of 4</span>
              <h2 id="wizard-step-1-heading">Website &amp; identity</h2>
              <p className="field-help">
                Review your product website and name. Metadata extraction uses a 5-second safe fetch budget and always
                allows manual editing.
              </p>
            </div>

            <div className="scrape-bar" aria-label="Fetch website details">
              <label className="form-field">
                Product website
                <div className="scrape-input-row">
                  <Globe size={16} aria-hidden="true" />
                  <input
                    aria-label="Product website"
                    name="website"
                    type="url"
                    required
                    maxLength={2048}
                    autoComplete="url"
                    placeholder="https://yourproduct.com"
                    value={draft.website}
                    onChange={e => updateField('website', e.target.value)}
                  />
                  <button
                    type="button"
                    className="button button-small"
                    disabled={scraping}
                    onClick={() => void fetchMetadata(draft.website)}
                  >
                    {scraping ? <LoaderCircle size={14} className="spin" /> : null}
                    {scraping ? 'Fetching…' : scrapeError ? 'Retry fetch' : 'Fetch details'}
                  </button>
                </div>
              </label>
              {scrapeMessage && (
                <p className={`form-status ${scrapeError ? 'error' : ''}`} role="status" aria-live="polite">
                  {scrapeMessage}
                </p>
              )}
              {preview && (preview.favicon || preview.ogImage) && (
                <div className="scrape-preview">
                  {preview.favicon && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      className="scrape-favicon"
                      src={preview.favicon}
                      alt="Detected site icon"
                      referrerPolicy="no-referrer"
                      onError={e => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}
                  {preview.ogImage && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      className="scrape-og"
                      src={preview.ogImage}
                      alt="Detected OpenGraph preview"
                      referrerPolicy="no-referrer"
                      onError={e => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}
                  <span>Detected preview from your website. Upload your own logo below once saved to an account.</span>
                </div>
              )}
            </div>

            <label className="form-field">
              <span className="field-label-row">
                <span>Product name</span>
                {inferred.name && <span className="inferred-badge">Prefilled from website</span>}
              </span>
              <input
                aria-label="Product name"
                name="name"
                required
                minLength={2}
                maxLength={60}
                placeholder="What are you building?"
                value={draft.name}
                onChange={e => updateField('name', e.target.value)}
              />
              <span className="field-help">2–60 characters.</span>
            </label>

            {account ? (
              <DraftAssets draftId={cloud?.id} mode="logo" />
            ) : (
              <div className="asset-upload-panel">
                <h3>Product logo</h3>
                <p className="field-help">
                  Sign in and save your preparation as an account draft in Step 4 to upload a private logo (PNG, JPEG,
                  WebP, or AVIF up to 5 MB).
                </p>
              </div>
            )}

            {stepError && (
              <p className="form-status error" role="alert">
                {stepError}
              </p>
            )}

            <div className="wizard-actions">
              {!initialDraft ? (
                <button type="button" className="button button-secondary" onClick={startNewProduct}>
                  <ArrowLeft size={15} /> Back to URL entry
                </button>
              ) : (
                <span />
              )}
              <button type="button" className="button" onClick={() => goToStep(2)}>
                Continue to Product <ArrowRight size={15} />
              </button>
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="wizard-panel" aria-labelledby="wizard-step-2-heading">
            <div className="wizard-panel-head">
              <span className="page-context">Step 2 of 4</span>
              <h2 id="wizard-step-2-heading">Product pitch</h2>
              <p className="field-help">
                Explain what your product does clearly so reviewers and early makers understand it right away.
              </p>
            </div>

            <label className="form-field">
              <span className="field-label-row">
                <span>Tagline</span>
                {inferred.tagline && <span className="inferred-badge">Prefilled from website</span>}
              </span>
              <input
                aria-label="Tagline"
                name="tagline"
                required
                minLength={5}
                maxLength={120}
                placeholder="What does it help someone do?"
                value={draft.tagline}
                onChange={e => updateField('tagline', e.target.value)}
              />
              <span className="field-help">Keep it specific. {draft.tagline.length}/120 characters.</span>
            </label>

            <label className="form-field">
              <span className="field-label-row">
                <span>About your product</span>
                {inferred.description && <span className="inferred-badge">Prefilled from website</span>}
              </span>
              <textarea
                aria-label="About your product"
                name="description"
                required
                minLength={20}
                maxLength={2000}
                rows={6}
                placeholder="Who is it for? What problem does it solve? What should a tester try first?"
                value={draft.description}
                onChange={e => updateField('description', e.target.value)}
              />
              <span className="field-help">20–2000 characters ({draft.description.length}/2000).</span>
            </label>

            {stepError && (
              <p className="form-status error" role="alert">
                {stepError}
              </p>
            )}

            <div className="wizard-actions">
              <button type="button" className="button button-secondary" onClick={() => goToStep(1)}>
                <ArrowLeft size={15} /> Back
              </button>
              <button type="button" className="button" onClick={() => goToStep(3)}>
                Continue to Details <ArrowRight size={15} />
              </button>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="wizard-panel" aria-labelledby="wizard-step-3-heading">
            <div className="wizard-panel-head">
              <span className="page-context">Step 3 of 4</span>
              <h2 id="wizard-step-3-heading">Details &amp; screenshots</h2>
              <p className="field-help">Choose the closest category and pricing model, and attach screenshots once saved.</p>
            </div>

            <div className="form-two-col">
              <label className="form-field">
                Category
                <select
                  aria-label="Category"
                  name="category"
                  value={draft.category}
                  onChange={e => updateField('category', e.target.value)}
                >
                  {categories.map(c => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-field">
                Pricing model
                <select
                  aria-label="Pricing model"
                  name="pricing"
                  value={draft.pricing}
                  onChange={e => updateField('pricing', e.target.value)}
                >
                  {['Free', 'Freemium', 'Paid', 'Open source'].map(p => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {account ? (
              <DraftAssets draftId={cloud?.id} mode="screenshots" />
            ) : (
              <div className="asset-upload-panel">
                <h3>Product screenshots</h3>
                <p className="field-help">
                  Sign in and save your preparation as an account draft in Step 4 to attach up to 4 private screenshots
                  (PNG, JPEG, WebP, or AVIF up to 5 MB each).
                </p>
              </div>
            )}

            {stepError && (
              <p className="form-status error" role="alert">
                {stepError}
              </p>
            )}

            <div className="wizard-actions">
              <button type="button" className="button button-secondary" onClick={() => goToStep(2)}>
                <ArrowLeft size={15} /> Back
              </button>
              <button type="button" className="button" onClick={() => goToStep(4)}>
                Continue to Launch <ArrowRight size={15} />
              </button>
            </div>
          </section>
        )}

        {step === 4 && (
          <section className="wizard-panel" aria-labelledby="wizard-step-4-heading">
            <div className="wizard-panel-head">
              <span className="page-context">Step 4 of 4</span>
              <h2 id="wizard-step-4-heading">Review &amp; save</h2>
              <p className="field-help">
                Confirm your preparation details, save privately to your account, or submit for moderation review.
              </p>
            </div>

            <article className="reference-card wizard-summary-card">
              <div className="moderation-card-head">
                <div>
                  <h3>{draft.name.trim() || 'Untitled product'}</h3>
                  <p className="field-help">
                    {draft.website || 'No URL entered'} · {categoryName} · {draft.pricing}
                  </p>
                </div>
                <span className="status-pill">
                  {submittedState
                    ? `Submitted (${submittedState.status.replace('_', ' ')})`
                    : cloud
                      ? `Account draft (rev ${cloud.revision})`
                      : 'Browser preparation'}
                </span>
              </div>
              <p>{draft.tagline.trim() || 'No tagline added yet.'}</p>
              <p className="field-help">Preparation summary — not published. Saving or approval never publishes automatically.</p>
            </article>

            <div className="wizard-checklist">
              <h3>Readiness checklist</h3>
              <ul>
                <li>
                  {completenessErrors[0] === null ? <Check size={14} /> : <AlertCircle size={14} />}
                  <span>
                    <strong>Website &amp; name:</strong>{' '}
                    {completenessErrors[0] === null ? 'Ready' : completenessErrors[0]}
                  </span>
                  <button type="button" className="quiet-link" onClick={() => setStep(1)}>
                    Edit
                  </button>
                </li>
                <li>
                  {completenessErrors[1] === null ? <Check size={14} /> : <AlertCircle size={14} />}
                  <span>
                    <strong>Tagline &amp; description:</strong>{' '}
                    {completenessErrors[1] === null ? 'Ready' : completenessErrors[1]}
                  </span>
                  <button type="button" className="quiet-link" onClick={() => setStep(2)}>
                    Edit
                  </button>
                </li>
                <li>
                  {completenessErrors[2] === null ? <Check size={14} /> : <AlertCircle size={14} />}
                  <span>
                    <strong>Category &amp; pricing:</strong>{' '}
                    {completenessErrors[2] === null ? `${categoryName} · ${draft.pricing}` : completenessErrors[2]}
                  </span>
                  <button type="button" className="quiet-link" onClick={() => setStep(3)}>
                    Edit
                  </button>
                </li>
              </ul>
              <p className="field-help">
                During the founding launch phase, mandatory feedback credits are disabled. Moderation approval is
                required before weekly launch scheduling (scheduled launch booking and publication are upcoming phases).
              </p>
            </div>

            {!account ? (
              <div className="notice-box">
                <h3>Sign in required to save to your account</h3>
                <p>
                  Your preparation is currently saved in this browser only. Sign in to save privately to your account,
                  upload a logo or screenshots, and submit for moderation review.
                </p>
                <div className="form-actions">
                  <Link href={`/signin?returnTo=${encodeURIComponent(signInReturnUrl)}`} className="button">
                    Sign in to save &amp; submit <ArrowUpRight size={15} />
                  </Link>
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => {
                      startNewProduct();
                      setStatusMessage('Browser preparation cleared.');
                    }}
                  >
                    <Trash2 size={14} /> Clear browser preparation
                  </button>
                </div>
              </div>
            ) : (
              <div className="wizard-account-actions">
                {!cloud ? (
                  <p className="field-help">
                    This preparation is only on this device. Click below to explicitly save it as a new private draft in
                    your account without overwriting existing drafts.
                  </p>
                ) : isDirtyCloud ? (
                  <p className="field-help">
                    You have unsaved edits compared to revision {cloud.revision} in your account. Save changes before
                    submitting.
                  </p>
                ) : (
                  <p className="field-help">
                    Saved privately in your account (revision {cloud.revision}).
                    {!submittedState ? ' Submit for moderation review when ready.' : ''}
                  </p>
                )}

                <div className="form-actions">
                  {(!cloud || isDirtyCloud) && (
                    <button
                      type="button"
                      className="button"
                      disabled={busy || !allComplete}
                      onClick={() => void saveAccountDraft()}
                    >
                      <Save size={15} />{' '}
                      {busy ? 'Saving…' : cloud ? 'Save changes to account draft' : 'Save as account draft'}
                    </button>
                  )}

                  {cloud && !submittedState && (
                    <button
                      type="button"
                      className="button"
                      disabled={busy || isDirtyCloud || !allComplete}
                      onClick={() => void submitForReview()}
                    >
                      <Send size={15} /> Submit for moderation review
                    </button>
                  )}

                  {!cloud && (
                    <button
                      type="button"
                      className="button button-secondary"
                      disabled={busy}
                      onClick={startNewProduct}
                    >
                      <Trash2 size={14} /> Clear browser preparation
                    </button>
                  )}

                  <Link href="/dashboard" className="button button-secondary">
                    <FileText size={14} /> Open dashboard
                  </Link>
                </div>
              </div>
            )}

            {duplicateConflict && (
              <div className="notice-box">
                <p>
                  Existing active listing: <strong>{duplicateConflict.name}</strong> ({duplicateConflict.canonicalUrl}).
                  Go to your{' '}
                  <Link href="/dashboard" className="quiet-link">
                    dashboard
                  </Link>{' '}
                  to file an ownership or duplicate report.
                </p>
              </div>
            )}

            <div className="wizard-actions">
              <button type="button" className="button button-secondary" onClick={() => goToStep(3)}>
                <ArrowLeft size={15} /> Back
              </button>
              <span />
            </div>
          </section>
        )}

        {statusMessage && (
          <p className={`form-status ${statusError ? 'error' : ''}`} role="status" aria-live="polite">
            {statusMessage}
          </p>
        )}
      </div>

      <aside className="form-aside">
        <h2>A good listing starts with clarity.</h2>
        <p>Tell someone what they can do with your product, who it helps, and what kind of feedback would be useful.</p>
        <ul className="checklist">
          <li>
            <Check size={14} />A clear, honest description.
          </li>
          <li>
            <Check size={14} />
            The category that fits best.
          </li>
          <li>
            <Check size={14} />
            No promises you can’t support.
          </li>
        </ul>
        <p className="field-help">
          {account
            ? 'Unsaved preparation stays in this browser until you explicitly save an account draft. Nothing is submitted or published automatically.'
            : 'This wizard preserves your preparation in this browser across refreshes and sign-in. Sign in to save across devices and upload images.'}
        </p>
        <Link href="/privacy" className="subtle-link">
          {account ? 'How account drafts work' : 'How local storage works'}
        </Link>
      </aside>
    </div>
  );
}
