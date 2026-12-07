'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check, Globe, LoaderCircle, Save, Trash2 } from 'lucide-react';
import { categories } from '@/lib/catalog';
import { DRAFT_KEY, isPublicWebUrl, parseDraft, type ProductDraft } from '@/lib/drafts';
import type { AccountDraft } from '@/lib/account-drafts';
import { DraftAssets } from '@/components/draft-assets';

interface ScrapePreview {
  favicon: string | null;
  ogImage: string | null;
}

const empty: ProductDraft = {
  website: '',
  name: '',
  tagline: '',
  description: '',
  category: 'productivity',
  pricing: 'Free',
  savedAt: '',
};

function normalizeInputUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)) return `https://${trimmed}`;
  return trimmed;
}

export function ProductDraftForm({
  initialWebsite = '',
  account = false,
  initialDraft,
}: {
  initialWebsite?: string;
  account?: boolean;
  initialDraft?: AccountDraft;
}): React.JSX.Element {
  const normalizedInitial = normalizeInputUrl(initialWebsite);
  const [cloud, setCloud] = useState<AccountDraft | undefined>(initialDraft);
  const [busy, setBusy] = useState(false);
  const [scraping, setScraping] = useState(false);
  const [scrapeMessage, setScrapeMessage] = useState('');
  const [scrapeError, setScrapeError] = useState(false);
  const [preview, setPreview] = useState<ScrapePreview | null>(null);
  const [draft, setDraft] = useState<ProductDraft>(
    initialDraft
      ? { ...initialDraft.data, savedAt: initialDraft.updated_at }
      : { ...empty, website: normalizedInitial },
  );
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  const [saved, setSaved] = useState(false);
  const [hasBrowserDraft, setHasBrowserDraft] = useState(false);
  const autoScrapedRef = useRef(false);

  useEffect(() => {
    try {
      const value = localStorage.getItem(DRAFT_KEY);
      const previous = value ? parseDraft(JSON.parse(value)) : null;
      if (account) {
        setHasBrowserDraft(Boolean(previous));
        return;
      }
      if (previous) {
        setDraft(current => (normalizedInitial && current.website === normalizedInitial ? current : previous));
        if (!normalizedInitial) {
          setSaved(true);
          setMessage('Your saved draft is ready to keep working on.');
        }
      }
    } catch {
      if (!account) {
        setError(true);
        setMessage('This browser could not load local storage. You can still fill out the form, but saving may be unavailable.');
      }
    }
  }, [account, normalizedInitial]);

  const fetchMetadata = useCallback(async (rawUrl: string): Promise<void> => {
    const candidate = normalizeInputUrl(rawUrl);
    if (!isPublicWebUrl(candidate)) {
      setScrapeError(true);
      setScrapeMessage('Enter a valid public HTTP or HTTPS website URL, or fill in the details manually.');
      return;
    }

    setScraping(true);
    setScrapeError(false);
    setScrapeMessage('Reading public website metadata…');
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
      if (!response.ok) {
        throw new Error(result.message || 'Could not fetch metadata from that website. Enter details manually below.');
      }

      setDraft(current => ({
        ...current,
        website: candidate,
        name: current.name.trim() ? current.name : result.title || current.name,
        tagline: current.tagline.trim() ? current.tagline : result.tagline || current.tagline,
        description: current.description.trim() ? current.description : result.description || current.description,
      }));
      setPreview(
        result.favicon || result.ogImage ? { favicon: result.favicon ?? null, ogImage: result.ogImage ?? null } : null,
      );
      const extractedAny = Boolean(result.title || result.tagline || result.description);
      setScrapeMessage(
        extractedAny
          ? 'Draft prefilled from your website. Review and edit any field before saving.'
          : 'No title or description tags were found. Fill in your product details manually below.',
      );
    } catch (failure) {
      setScrapeError(true);
      if (failure instanceof Error && failure.name === 'AbortError') {
        setScrapeMessage('Metadata fetch timed out; enter details manually below.');
      } else {
        setScrapeMessage(
          failure instanceof Error
            ? failure.message
            : 'Metadata could not be loaded; enter details manually below.',
        );
      }
    } finally {
      clearTimeout(timeoutId);
      setScraping(false);
    }
  }, []);

  useEffect(() => {
    if (!initialDraft && normalizedInitial && !autoScrapedRef.current) {
      autoScrapedRef.current = true;
      void fetchMetadata(normalizedInitial);
    }
  }, [initialDraft, normalizedInitial, fetchMetadata]);

  function update(key: keyof ProductDraft, value: string): void {
    setDraft(current => ({ ...current, [key]: value }));
    setSaved(false);
  }

  async function save(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(false);
    const normalizedWebsite = normalizeInputUrl(draft.website);
    if (!isPublicWebUrl(normalizedWebsite)) {
      setError(true);
      setMessage('Enter an HTTP or HTTPS website URL without embedded credentials.');
      return;
    }
    if (draft.name.trim().length < 2 || draft.tagline.trim().length < 5 || draft.description.trim().length < 20) {
      setError(true);
      setMessage('Add a product name, a short tagline, and a description of at least 20 characters.');
      return;
    }
    try {
      const next = {
        ...draft,
        website: normalizedWebsite,
        name: draft.name.trim(),
        tagline: draft.tagline.trim(),
        description: draft.description.trim(),
        savedAt: new Date().toISOString(),
      };
      if (account) {
        setBusy(true);
        const { savedAt: _savedAt, ...data } = next;
        void _savedAt;
        const response = await fetch('/api/account/drafts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data, ...(cloud ? { id: cloud.id, revision: cloud.revision } : {}) }),
        });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(
            response.status === 409
              ? 'This draft changed in another tab. Reload before saving; copy your edits first.'
              : result.error === 'ORIGIN_REJECTED'
                ? 'The app address does not match this request. Open the configured app address and retry.'
                : result.error === 'SIGN_IN_REQUIRED'
                  ? 'Your session needs refreshing. Sign in again; copy your edits first.'
                  : result.error === 'INVALID_DRAFT'
                    ? 'Check all product details before saving.'
                    : 'Account draft could not be saved. Your edits are still here.',
          );
        }
        setCloud(result.draft);
        setDraft(next);
        setSaved(true);
        setMessage('Draft saved to your account. Nothing has been submitted or published.');
        return;
      }
      localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
      setDraft(next);
      setSaved(true);
      setMessage('Draft saved on this device. Nothing has been submitted or published.');
    } catch (failure) {
      setError(true);
      setMessage(
        account && failure instanceof Error
          ? failure.message
          : 'This browser could not save the draft. Copy your text before leaving.',
      );
    } finally {
      setBusy(false);
    }
  }

  function clear(): void {
    try {
      localStorage.removeItem(DRAFT_KEY);
      setDraft(empty);
      setPreview(null);
      setScrapeMessage('');
      setSaved(false);
      setError(false);
      setMessage('Local draft deleted.');
    } catch {
      setError(true);
      setMessage('Could not delete the draft from browser storage. You can clear site storage in your browser settings.');
    }
  }

  const signInReturnUrl = isPublicWebUrl(normalizeInputUrl(draft.website))
    ? `/submit?url=${encodeURIComponent(normalizeInputUrl(draft.website))}`
    : '/submit';

  return (
    <div className="form-layout">
      <div className="product-form-column">
        {!initialDraft && (
          <section className="scrape-bar" aria-label="Fetch website details">
            <div className="scrape-controls">
              <label className="form-field scrape-url-field">
                Start with your product URL
                <div className="scrape-input-row">
                  <Globe size={16} aria-hidden="true" />
                  <input
                    type="url"
                    name="scrapeUrl"
                    placeholder="https://yourproduct.com"
                    maxLength={2048}
                    value={draft.website}
                    onChange={event => update('website', event.target.value)}
                  />
                  <button
                    type="button"
                    className="button button-small"
                    disabled={scraping}
                    onClick={() => void fetchMetadata(draft.website)}
                  >
                    {scraping ? <LoaderCircle size={14} className="spin" /> : null}
                    {scraping ? 'Fetching…' : 'Fetch details'}
                  </button>
                </div>
              </label>
            </div>
            <div className="scrape-actions-row">
              <span className="field-help">5-second fetch budget. Missing metadata never blocks manual editing.</span>
              {!account && (
                <Link className="quiet-link" href={`/signin?returnTo=${encodeURIComponent(signInReturnUrl)}`}>
                  Sign in to save to your account <ArrowUpRight size={13} />
                </Link>
              )}
            </div>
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
                <span>Detected from website (preview only — upload your own images below).</span>
              </div>
            )}
          </section>
        )}

        <form className="product-form" onSubmit={save}>
            <label className="form-field">
              Product website
              <input
                aria-label="Product website"
                name="website"
                type="url"
                required
                maxLength={2048}
                autoComplete="url"
                placeholder="https://yourproduct.com"
                value={draft.website}
                onChange={event => update('website', event.target.value)}
              />
              <span className="field-help">Public HTTP or HTTPS URL. We only fetch public metadata, never behind logins.</span>
            </label>
            <div className="form-two-col">
              <label className="form-field">
                Product name
                <input
                  name="name"
                  required
                  minLength={2}
                  maxLength={60}
                  placeholder="What are you building?"
                  value={draft.name}
                  onChange={event => update('name', event.target.value)}
                />
              </label>
              <label className="form-field">
                Category
                <select name="category" value={draft.category} onChange={event => update('category', event.target.value)}>
                  {categories.map(c => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="form-field">
              One-line description
              <input
                aria-label="One-line description"
                name="tagline"
                required
                minLength={5}
                maxLength={120}
                placeholder="What does it help someone do?"
                value={draft.tagline}
                onChange={event => update('tagline', event.target.value)}
              />
              <span className="field-help">Keep it specific. {draft.tagline.length}/120 characters.</span>
            </label>
            <label className="form-field">
              About your product
              <textarea
                name="description"
                required
                minLength={20}
                maxLength={2000}
                rows={5}
                placeholder="Who is it for? What problem does it solve? What should a tester try first?"
                value={draft.description}
                onChange={event => update('description', event.target.value)}
              />
            </label>
            <label className="form-field">
              Pricing model
              <select name="pricing" value={draft.pricing} onChange={event => update('pricing', event.target.value)}>
                {['Free', 'Freemium', 'Paid', 'Open source'].map(p => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            <div className="form-actions">
              <button className="button" type="submit" disabled={busy}>
                {saved ? <Check size={16} /> : <Save size={16} />}
                {saved ? 'Draft saved' : account ? 'Save account draft' : 'Save local draft'}
              </button>
              {!account && (
                <button className="button button-secondary" type="button" onClick={clear}>
                  <Trash2 size={14} />
                  Delete draft
                </button>
              )}
            </div>
            <p className={`form-status ${error ? 'error' : ''}`} role="status" aria-live="polite">
              {message}
            </p>
            {saved && (
              <Link href="/dashboard" className="quiet-link">
                See your draft in the dashboard <ArrowUpRight size={14} />
              </Link>
            )}
          </form>

        {account && hasBrowserDraft && !initialDraft && (
          <p className="field-help">
            You also have a saved draft on this browser.{' '}
            <Link href="/dashboard" className="quiet-link">
              Review or import it in your dashboard
            </Link>
            .
          </p>
        )}
        {account && <DraftAssets draftId={cloud?.id} />}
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
            ? 'Drafts and uploaded images are private to your account. Moderation and publication are next.'
            : 'This form saves one draft in this browser only. Sign in to save across devices and upload images.'}
        </p>
        <Link href="/privacy" className="subtle-link">
          {account ? 'How account drafts work' : 'How local storage works'}
        </Link>
      </aside>
    </div>
  );
}
