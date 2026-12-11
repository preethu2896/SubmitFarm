'use client';

import Link from 'next/link';
import { workspaceJson } from '@/lib/workspace-request';
import { useCallback, useEffect, useState } from 'react';
import { Flag, Send, Shield } from 'lucide-react';
import { BadgeEmbedPanel } from '@/components/badges/badge-embed-panel';
import { ProductDraftForm } from '@/components/product-draft-form';
import { categories } from '@/lib/catalog';
import type { AccountDraft } from '@/lib/account-drafts';
import { clearWizardStorage, wizardStorageKeys } from '@/lib/auth/wizard-session';
import { isPublicWebUrl, parseDraft, type ProductDraft } from '@/lib/drafts';
import { REPORT_REASONS, type ProductStatus, type ReportReason } from '@/lib/products/moderation';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

interface SubmissionItem {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  websiteUrl: string;
  canonicalUrl: string | null;
  sourceDraftId: string | null;
  pricing: 'Free' | 'Freemium' | 'Paid' | 'Open source';
  platforms?: string[];
  technologies?: string[];
  socialLinks?: Record<string, string>;
  audience?: string;
  alternatives?: string;
  launchComment?: string;
  status: ProductStatus;
  foundingFreeRequested?: boolean;
  launchWeekStart?: string | null;
  freeBookingIssue?: 'premium_required' | 'no_seats' | null;
  launchActivationIssue?: 'cancelled' | 'eligibility' | 'missed_start' | null;
  cancellationAvailable?: boolean;
  categories: string[];
  assets: Array<{ id: string; kind: string; status: string; signedUrl: string | null }>;
  events: Array<{ id: string; action: string; toStatus: string | null; makerNote: string; createdAt: string }>;
}

interface ReportItem {
  id: string;
  productId: string;
  reason: ReportReason;
  details: string;
  status: string;
  resolutionNote: string;
  createdAt: string;
}

interface DuplicateConflict {
  id: string;
  name: string;
  canonicalUrl: string | null;
}

export function AccountDrafts({ accountScope, isAdmin = false }: { accountScope: string; isAdmin?: boolean }): React.JSX.Element {
  const [drafts, setDrafts] = useState<AccountDraft[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [local, setLocal] = useState<ProductDraft | null>(null);
  const [message, setMessage] = useState('Loading account drafts…');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [extrasError, setExtrasError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<AccountDraft | null>(null);
  const [creating, setCreating] = useState(false);

  const [conflict, setConflict] = useState<DuplicateConflict | null>(null);
  const [reportReason, setReportReason] = useState<ReportReason>('ownership_claim');
  const [reportDetails, setReportDetails] = useState('');
  const [reportEvidence, setReportEvidence] = useState('');

  const [resubmitting, setResubmitting] = useState<SubmissionItem | null>(null);
  const [resubmitError, setResubmitError] = useState('');
  const [resubmitForm, setResubmitForm] = useState({
    website: '',
    name: '',
    tagline: '',
    description: '',
    category: categories[0].slug,
    categories: [categories[0].slug],
    pricing: 'Free' as 'Free' | 'Freemium' | 'Paid' | 'Open source',
    platforms: [] as string[],
    technologies: [] as string[],
    socialLinks: {} as Record<string, string>,
    audience: '',
    alternatives: '',
    slug: '',
    launchComment: '',
  });

  function openResubmit(item: SubmissionItem): void {
    setResubmitError('');
    setResubmitting(item);
    setResubmitForm({
      website: item.websiteUrl,
      name: item.name,
      tagline: item.tagline,
      description: item.description,
      category: item.categories[0] ?? categories[0].slug,
      categories: item.categories.length > 0 ? item.categories : [categories[0].slug],
      pricing: item.pricing,
      platforms: item.platforms ?? [],
      technologies: item.technologies ?? [],
      socialLinks: item.socialLinks ?? {},
      audience: item.audience ?? '',
      alternatives: item.alternatives ?? '',
      slug: item.slug ?? '',
      launchComment: item.launchComment ?? '',
    });
  }

  const load = useCallback(async (options?: { preserveMessage?: boolean }): Promise<boolean> => {
    setLoading(true);
    setLoadError(false);
    setExtrasError(false);
    // Optional panels must never block draft access. Failures remain visible.
    void workspaceJson<{ submissions: SubmissionItem[] }>('/api/account/submissions')
      .then(result => setSubmissions(result.submissions ?? [])).catch(() => setExtrasError(true));
    void workspaceJson<{ reports: ReportItem[] }>('/api/reports')
      .then(result => setReports(result.reports ?? [])).catch(() => setExtrasError(true));
    try {
      const result = await workspaceJson<{ drafts: AccountDraft[] }>('/api/account/drafts');
      if (!Array.isArray(result.drafts)) throw new Error('INVALID_RESPONSE');
      setDrafts(result.drafts);
      if (!options?.preserveMessage) setMessage('');
      return true;
    } catch {
      setLoadError(true);
      setMessage('Account drafts could not load. Please retry. Your browser draft has not been changed.');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    try {
      const raw = localStorage.getItem(wizardStorageKeys(accountScope).draft);
      setLocal(raw ? parseDraft(JSON.parse(raw)) : null);
    } catch {
      /* Browser import is optional. */
    }
  }, [accountScope, load]);

  async function importLocal(): Promise<void> {
    if (!local || busy) return;
    setBusy(true);
    try {
      const keyName = wizardStorageKeys(accountScope).import;
      let key = localStorage.getItem(keyName);
      if (!key || !UUID_PATTERN.test(key)) {
        key = crypto.randomUUID();
        localStorage.setItem(keyName, key);
      }
      const { savedAt: _savedAt, ...data } = local;
      void _savedAt;
      const response = await fetch('/api/account/drafts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data, importKey: key }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 409) throw new Error('Import hit a concurrent conflict. Your browser copy is retained. Retry import.');
        if (response.status === 400) throw new Error('Browser draft details are incomplete or invalid. Check them on /submit before importing.');
        if (response.status === 401) throw new Error('Your session expired. Sign in again to import this draft.');
        if (response.status === 403) throw new Error('Open this site at its configured address before importing.');
        throw new Error('Import failed. Your browser copy is retained. Please retry.');
      }
      const reloaded = await load({ preserveMessage: true });
      if (reloaded) {
        setMessage(
          result.alreadyImported
            ? 'This browser draft was already imported to your account. Browser copy retained.'
            : 'Imported to this account. Browser copy retained; no account draft was overwritten.',
        );
        setLocal(null);
      }
    } catch (failure) {
      setMessage(
        failure instanceof Error ? failure.message : 'Import failed. Your browser copy is retained. Please retry.',
      );
    } finally {
      setBusy(false);
    }
  }

  function discardLocal(): void {
    try {
      if (local) localStorage.removeItem(wizardStorageKeys(accountScope).import);
      clearWizardStorage(localStorage, accountScope);
      setLocal(null);
      setMessage('Browser draft copy deleted. Your account drafts were not changed.');
    } catch {
      setMessage('Could not delete the browser draft from local storage.');
    }
  }

  async function remove(draft: AccountDraft): Promise<void> {
    if (!window.confirm(`Delete the account draft “${draft.data.name}”?`)) return;
    setBusy(true);
    try {
      const response = await fetch('/api/account/drafts', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: draft.id, revision: draft.revision }),
      });
      if (!response.ok) {
        if (response.status === 409) {
          await load({ preserveMessage: true });
          throw new Error('This draft changed in another tab or device. Drafts reloaded; check before deleting.');
        }
        if (response.status === 401) throw new Error('Your session expired. Sign in again to delete this draft.');
        throw new Error('Draft could not be deleted. Reload to check whether it changed.');
      }
      const reloaded = await load({ preserveMessage: true });
      if (reloaded) setMessage('Account draft deleted.');
    } catch (failure) {
      setMessage(
        failure instanceof Error ? failure.message : 'Draft could not be deleted. Reload to check whether it changed.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function retryFreeBooking(draft: AccountDraft): Promise<void> {
    if (busy) return;
    setBusy(true);
    setConflict(null);
    try {
      const response = await fetch('/api/account/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draftId: draft.id, launchFree: true, revision: draft.revision }),
      });
      const result = await response.json().catch(() => ({}));
      if (response.status === 503 && result.error === 'MODERATION_NOT_CONFIGURED') {
        throw new Error('Moderation database tables are not enabled yet (migration 006 pending). Your draft is safely stored.');
      }
      if (response.status === 409 && result.error === 'DUPLICATE_URL') {
        if (result.existingProduct) {
          setConflict(result.existingProduct as DuplicateConflict);
        }
        throw new Error(
          result.message ||
            'Another active listing already uses this website URL. You can report a duplicate or claim ownership below.',
        );
      }
      if (!response.ok) {
        throw new Error(result.message || 'Could not submit draft for moderation.');
      }
      await load({ preserveMessage: true });
      setMessage(result.product?.launch_week_start ? 'Your Free launch is scheduled.' : 'No Free week could be booked.');
    } catch (failure) {
      setMessage(failure instanceof Error ? failure.message : 'Could not submit draft for moderation.');
    } finally {
      setBusy(false);
    }
  }

  async function cancelFreeBooking(item: SubmissionItem): Promise<void> {
    if (busy || !window.confirm(`Cancel the Free launch for “${item.name}”? This releases its seat.`)) return;
    setBusy(true);
    try {
      const response = await fetch('/api/account/launch-booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: item.id }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.message || 'Could not cancel the booking.');
      await load({ preserveMessage: true });
      setMessage('Free launch booking cancelled. Your listing is still saved.');
    } catch (failure) {
      setMessage(failure instanceof Error ? failure.message : 'Could not cancel the booking.');
    } finally {
      setBusy(false);
    }
  }

  async function submitReport(): Promise<void> {
    if (!conflict || busy) return;
    setBusy(true);
    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: conflict.id,
          reason: reportReason,
          details: reportDetails.trim(),
          evidenceUrl: reportEvidence.trim() || undefined,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message || 'Could not submit report. Include at least 10 characters of detail.');
      }
      setConflict(null);
      setReportDetails('');
      setReportEvidence('');
      await load({ preserveMessage: true });
      setMessage('Report sent to moderation reviewers.');
    } catch (failure) {
      setMessage(failure instanceof Error ? failure.message : 'Could not submit report.');
    } finally {
      setBusy(false);
    }
  }

  async function saveResubmission(): Promise<void> {
    if (!resubmitting || busy) return;
    setResubmitError('');
    const website = resubmitForm.website.trim();
    const name = resubmitForm.name.trim();
    const tagline = resubmitForm.tagline.trim();
    const description = resubmitForm.description.trim();
    if (!isPublicWebUrl(website)) {
      setResubmitError('Enter a valid public HTTP or HTTPS website URL without embedded credentials.');
      return;
    }
    if (name.length < 2 || tagline.length < 5 || description.length < 20) {
      setResubmitError('Provide a product name (2+ chars), tagline (5+ chars), and description (20+ chars).');
      return;
    }
    setBusy(true);
    try {
      const response = await fetch('/api/account/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: resubmitting.id,
          data: {
            ...resubmitForm,
            category: resubmitForm.categories[0] ?? resubmitForm.category,
            website,
            name,
            tagline,
            description,
          },
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message || 'Could not resubmit product.');
      }
      setResubmitting(null);
      await load({ preserveMessage: true });
      setMessage(`“${name}” was resubmitted for moderation review.`);
    } catch (failure) {
      const msg = failure instanceof Error ? failure.message : 'Could not resubmit product.';
      setResubmitError(msg);
      setMessage(msg);
    } finally {
      setBusy(false);
    }
  }

  if (editing || creating) {
    return (
      <>
        <button
          className="button button-secondary account-drafts-back"
          onClick={() => {
            setEditing(null);
            setCreating(false);
            void load();
          }}
        >
          Back to drafts
        </button>
        <ProductDraftForm key={editing?.id || 'new'} account initialDraft={editing || undefined} />
      </>
    );
  }

  return (
    <section className="dashboard-workspace">
      <div className="moderation-header-row">
        <div>
          <h2>Your private account drafts</h2>
          <p>Saved drafts follow your account across devices. Saving stays private until you submit for review.</p>
        </div>
        <div className="form-actions">
          <button className="button" onClick={() => setCreating(true)}>
            New account draft
          </button>
          <Link href="/test-drive" className="button button-secondary">
            Test other products
          </Link>
          {isAdmin && (
            <Link href="/admin" className="button button-secondary">
              <Shield size={15} /> Open moderation console
            </Link>
          )}
        </div>
      </div>

      {local && (
        <div className="notice-box">
          <h3>Import a browser draft?</h3>
          <p>
            This browser contains a draft. Import only if it belongs to you. Import creates a separate account draft and
            retains the browser copy.
          </p>
          <div className="form-actions">
            <button className="button button-secondary" disabled={busy} onClick={() => void importLocal()}>
              Import browser draft to this account
            </button>
            <button className="button button-secondary" type="button" disabled={busy} onClick={discardLocal}>
              Delete browser copy
            </button>
          </div>
        </div>
      )}

      {conflict && (
        <div className="notice-box moderation-conflict-box">
          <h3>
            <Flag size={15} /> Existing submission for {conflict.canonicalUrl}
          </h3>
          <p>
            “{conflict.name}” is already registered for that URL. If you are the real maker or this is an error, send a
            private ownership or duplicate report to staff.
          </p>
          <div className="form-two-col">
            <label className="form-field">
              Report type
              <select
                value={reportReason}
                onChange={e => setReportReason(e.target.value as ReportReason)}
              >
                {REPORT_REASONS.map(r => (
                  <option key={r} value={r}>
                    {r.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-field">
              Verification / evidence URL (optional)
              <input
                type="url"
                placeholder="https://yourproduct.com/verify.txt"
                value={reportEvidence}
                onChange={e => setReportEvidence(e.target.value)}
              />
            </label>
          </div>
          <label className="form-field">
            Details for moderators (10+ characters)
            <textarea
              rows={3}
              value={reportDetails}
              placeholder="Explain why this listing is a duplicate or how you can verify domain ownership."
              onChange={e => setReportDetails(e.target.value)}
            />
          </label>
          <div className="form-actions">
            <button type="button" className="button button-small" disabled={busy} onClick={() => void submitReport()}>
              Submit report
            </button>
            <button
              type="button"
              className="button button-small button-secondary"
              onClick={() => setConflict(null)}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <p role="status" className="form-status">
        {message}
      </p>

      {loadError && <button type="button" className="button button-secondary" disabled={loading} onClick={() => void load()}>Retry loading drafts</button>}
      {extrasError && <p role="status">Submissions or reports could not load. Your drafts are available separately. <button type="button" disabled={loading} onClick={() => void load()}>Retry workspace</button></p>}
      {!loading && !loadError && drafts.length === 0 && <div className="notice-box"><h3>No account drafts yet</h3><p>Create a private draft to prepare your launch.</p></div>}
      <div className="account-drafts-list">
        {drafts.map(draft => {
          const linkedSubmission = submissions.find(
            s =>
              s.sourceDraftId === draft.id &&
              ['draft', 'pending_review', 'approved', 'published', 'rejected'].includes(s.status),
          );
          const needsResubmit =
            linkedSubmission && (linkedSubmission.status === 'rejected' || linkedSubmission.status === 'draft');
          return (
            <article className="reference-card" key={draft.id}>
              <h3>{draft.data.name}</h3>
              <p>{draft.data.tagline}</p>
              <div className="form-actions">
                <button className="button button-secondary" onClick={() => setEditing(draft)}>
                  Edit draft
                </button>
                {needsResubmit ? (
                  <button
                    className="button"
                    type="button"
                    disabled={busy}
                    onClick={() => openResubmit(linkedSubmission)}
                  >
                    <Send size={14} /> Edit &amp; resubmit ({linkedSubmission.status})
                  </button>
                ) : null}
                <button className="button button-secondary" disabled={busy} onClick={() => void remove(draft)}>
                  Delete draft
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {submissions.length > 0 && (
        <section className="moderation-section">
          <h2>Submitted products &amp; moderation status</h2>
          <div className="account-drafts-list">
            {submissions.map(item => {
              const latestNote = item.events.find(e => e.makerNote)?.makerNote;
              const sourceDraft = drafts.find(draft => draft.id === item.sourceDraftId);
              const statusLabel = item.foundingFreeRequested && item.status === 'pending_review'
                ? 'Needs review'
                : item.status.replace('_', ' ');
              return (
                <article className="reference-card moderation-card" key={item.id}>
                  <div className="moderation-card-head">
                    <div>
                      <h3>{item.name}</h3>
                      <p className="field-help">
                        {item.websiteUrl} · {item.pricing} · Slug: <code>{item.slug}</code>
                      </p>
                    </div>
                    <span className={`status-pill status-${item.status}`}>{statusLabel}</span>
                  </div>
                  <p>{item.tagline}</p>
                  {item.status === 'approved' && item.launchWeekStart && !item.launchActivationIssue && (
                    <p>Scheduled for the week of <time dateTime={item.launchWeekStart}>{
                      new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' })
                        .format(new Date(item.launchWeekStart))
                    }</time> · Free</p>
                  )}
                  {item.cancellationAvailable && (
                    <button type="button" className="button button-small button-secondary" disabled={busy}
                      onClick={() => void cancelFreeBooking(item)}>Cancel booking</button>
                  )}
                  {item.launchActivationIssue === 'eligibility' && (
                    <p className="field-help">This launch needs a review before it can go live. <Link href="/contact">Contact support</Link> for help.</p>
                  )}
                  {item.status === 'approved' && item.freeBookingIssue === 'premium_required' && (
                    <p className="field-help">Your first-product Free launch is already used or reserved.</p>
                  )}
                  {item.status === 'approved' && (item.freeBookingIssue === 'no_seats'
                    || item.launchActivationIssue === 'cancelled' || item.launchActivationIssue === 'missed_start') && (
                    <div className="form-actions">
                      <p className="field-help">{item.freeBookingIssue === 'no_seats'
                        ? 'No Free launch weeks have space right now.'
                        : item.launchActivationIssue === 'missed_start'
                          ? 'This booking missed its launch window.'
                          : 'This Free booking was cancelled.'}</p>
                      {sourceDraft && (
                        <button type="button" className="button button-small button-secondary" disabled={busy}
                          onClick={() => void retryFreeBooking(sourceDraft)}>
                          {item.freeBookingIssue === 'no_seats' ? 'Retry Free booking' : 'Book the next Free week'}
                        </button>
                      )}
                    </div>
                  )}
                  {item.assets.length > 0 && (
                    <div className="asset-grid">
                      {item.assets.map(asset => (
                        <div className="asset-card" key={asset.id}>
                          {asset.signedUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={asset.signedUrl} alt={`${item.name} ${asset.kind}`} />
                          ) : (
                            <div className="asset-placeholder">{asset.kind}</div>
                          )}
                          <div className="asset-meta">
                            <span>
                              {asset.kind} · {asset.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {latestNote && (
                    <p className="field-help">
                      <strong>Moderator feedback:</strong> {latestNote}
                    </p>
                  )}
                  {(item.status === 'rejected' || item.status === 'draft') && (
                    <div className="form-actions">
                      <button
                        type="button"
                        className="button button-small button-secondary"
                        onClick={() => openResubmit(item)}
                      >
                        Edit &amp; resubmit
                      </button>
                    </div>
                  )}
                  {item.status === 'published' && (
                    <details className="badge-embed-disclosure">
                      <summary>Get embed badge</summary>
                      <BadgeEmbedPanel slug={item.slug} productName={item.name} eligible />
                    </details>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {resubmitting && (
        <div className="moderation-edit-box">
          <h3>Edit &amp; resubmit “{resubmitting.name}”</h3>
          <label className="form-field">
            Website URL
            <input
              value={resubmitForm.website}
              onChange={e => setResubmitForm({ ...resubmitForm, website: e.target.value })}
            />
          </label>
          <div className="form-two-col">
            <label className="form-field">
              Product name
              <input
                value={resubmitForm.name}
                onChange={e => setResubmitForm({ ...resubmitForm, name: e.target.value })}
              />
            </label>
            <label className="form-field">
              Category
              <select
                value={resubmitForm.category}
                onChange={e => setResubmitForm({ ...resubmitForm, category: e.target.value })}
              >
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
              value={resubmitForm.tagline}
              onChange={e => setResubmitForm({ ...resubmitForm, tagline: e.target.value })}
            />
          </label>
          <label className="form-field">
            About your product
            <textarea
              rows={4}
              value={resubmitForm.description}
              onChange={e => setResubmitForm({ ...resubmitForm, description: e.target.value })}
            />
          </label>
          <label className="form-field">
            Pricing model
            <select
              value={resubmitForm.pricing}
              onChange={e =>
                setResubmitForm({
                  ...resubmitForm,
                  pricing: e.target.value as 'Free' | 'Freemium' | 'Paid' | 'Open source',
                })
              }
            >
              {['Free', 'Freemium', 'Paid', 'Open source'].map(p => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
          {resubmitError && (
            <p className="form-status error" role="alert">
              {resubmitError}
            </p>
          )}
          <div className="form-actions">
            <button type="button" className="button button-small" disabled={busy} onClick={() => void saveResubmission()}>
              Resubmit for review
            </button>
            <button
              type="button"
              className="button button-small button-secondary"
              onClick={() => {
                setResubmitting(null);
                setResubmitError('');
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {reports.length > 0 && (
        <section className="moderation-section">
          <h2>Your submitted reports</h2>
          <div className="account-drafts-list">
            {reports.map(r => (
              <article className="reference-card moderation-card" key={r.id}>
                <div className="moderation-card-head">
                  <strong>{r.reason.replace('_', ' ')}</strong>
                  <span className={`status-pill status-${r.status}`}>{r.status}</span>
                </div>
                <p className="field-help">{r.details}</p>
                {r.resolutionNote && (
                  <p className="field-help">
                    <strong>Resolution:</strong> {r.resolutionNote}
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
    </section>
  );
}
