'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, EyeOff, Pencil, RotateCcw, ShieldAlert, X } from 'lucide-react';
import { categories } from '@/lib/catalog';
import { PRODUCT_STATUSES, type ProductStatus, type ReportStatus } from '@/lib/products/moderation';

interface AdminAsset {
  id: string;
  kind: 'logo' | 'screenshot';
  mimeType: string;
  byteSize: number;
  altText: string;
  status: 'pending' | 'approved' | 'rejected';
  signedUrl: string | null;
}

interface AdminEvent {
  id: string;
  actorId: string | null;
  action: string;
  fromStatus: string | null;
  toStatus: string | null;
  makerNote: string;
  createdAt: string;
}

interface AdminInternalNote {
  id: string;
  eventId: string | null;
  authorId: string | null;
  note: string;
  createdAt: string;
}

interface AdminProduct {
  id: string;
  makerId: string;
  maker: { id: string; handle: string; display_name: string } | null;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  websiteUrl: string;
  canonicalUrl: string | null;
  pricing: 'Free' | 'Freemium' | 'Paid' | 'Open source';
  platform: string;
  platforms?: string[];
  technologies?: string[];
  socialLinks?: Record<string, string>;
  audience: string;
  alternatives?: string;
  launchComment?: string;
  features: string[];
  status: ProductStatus;
  createdAt: string;
  categories: string[];
  assets: AdminAsset[];
  events: AdminEvent[];
  internalNotes: AdminInternalNote[];
}

interface AdminReport {
  id: string;
  productId: string;
  reporter: { id: string; handle: string; display_name: string };
  reason: string;
  details: string;
  evidenceUrl: string | null;
  status: ReportStatus;
  resolutionNote: string;
  createdAt: string;
}

interface EditBuffer {
  name: string;
  tagline: string;
  description: string;
  websiteUrl: string;
  category: string;
  pricing: 'Free' | 'Freemium' | 'Paid' | 'Open source';
  platform: string;
  audience: string;
}

export function ModerationConsole(): React.JSX.Element {
  const [filterStatus, setFilterStatus] = useState<'all' | ProductStatus>('pending_review');
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [statusMessage, setStatusMessage] = useState('Loading moderation queue…');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [busy, setBusy] = useState(false);
  const [makerNotes, setMakerNotes] = useState<Record<string, string>>({});
  const [internalNotes, setInternalNotes] = useState<Record<string, string>>({});
  const [transferTargets, setTransferTargets] = useState<Record<string, string>>({});
  const [reportNotes, setReportNotes] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditBuffer | null>(null);

  const loadQueue = useCallback(async (targetFilter: 'all' | ProductStatus): Promise<void> => {
    setLoading(true);
    setLoadError(false);
    try {
      const response = await fetch(`/api/admin/moderation?status=${encodeURIComponent(targetFilter)}`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(12_000),
      });
      const result = await response.json().catch(() => ({}));
      if (response.status === 503 && result.error === 'MODERATION_NOT_CONFIGURED') {
        setUnavailable(true);
        setStatusMessage('Moderation schema is not enabled on this database yet (migration 006 pending).');
        return;
      }
      if (!response.ok) {
        throw new Error(result.error === 'ADMIN_REQUIRED' ? 'Staff admin access required.' : 'Could not load queue.');
      }
      setUnavailable(false);
      setProducts(result.products ?? []);
      setReports(result.reports ?? []);
      setStatusMessage('');
    } catch (failure) {
      setLoadError(true);
      setStatusMessage(failure instanceof Error ? failure.message : 'Moderation queue unavailable.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadQueue(filterStatus);
  }, [filterStatus, loadQueue]);

  async function sendCommand(payload: Record<string, unknown>, successText: string): Promise<boolean> {
    if (busy) return false;
    setBusy(true);
    try {
      const response = await fetch('/api/admin/moderation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message || result.error || 'Action failed.');
      }
      setStatusMessage(successText);
      await loadQueue(filterStatus);
      return true;
    } catch (failure) {
      setStatusMessage(failure instanceof Error ? failure.message : 'Moderation action failed.');
      return false;
    } finally {
      setBusy(false);
    }
  }

  function startEdit(product: AdminProduct): void {
    setEditingId(product.id);
    setEditForm({
      name: product.name,
      tagline: product.tagline,
      description: product.description,
      websiteUrl: product.websiteUrl,
      category: product.categories[0] ?? categories[0].slug,
      pricing: product.pricing,
      platform: product.platform || 'Web',
      audience: product.audience || '',
    });
  }

  return (
    <div className="moderation-console">
      <div className="moderation-tabs" role="tablist" aria-label="Filter moderation queue">
        {(['pending_review', 'approved', 'rejected', 'hidden', 'all'] as const).map(status => (
          <button
            key={status}
            type="button"
            role="tab"
            aria-selected={filterStatus === status}
            className={`button button-small ${filterStatus === status ? '' : 'button-secondary'}`}
            onClick={() => setFilterStatus(status)}
          >
            {status.replace('_', ' ')}
          </button>
        ))}
      </div>

      {statusMessage && (
        <p className={`form-status ${loadError ? 'error' : ''}`} role="status" aria-live="polite">
          {statusMessage}
        </p>
      )}
      {loadError && (
        <div>
          <button
            type="button"
            className="button button-secondary"
            disabled={loading}
            onClick={() => void loadQueue(filterStatus)}
          >
            Retry loading queue
          </button>
        </div>
      )}

      {!unavailable && (
        <>
          <section className="moderation-section">
            <h2>Product submissions ({products.length})</h2>
            {products.length === 0 ? (
              <p className="field-help">No products in this queue state.</p>
            ) : (
              <div className="account-drafts-list">
                {products.map(product => (
                  <article className="reference-card moderation-card" key={product.id}>
                    <div className="moderation-card-head">
                      <div>
                        <h3>{product.name}</h3>
                        <p className="field-help">
                          Slug: <code>{product.slug}</code> · Canonical: <code>{product.canonicalUrl ?? product.websiteUrl}</code> · Maker:{' '}
                          {product.maker ? `${product.maker.display_name} (@${product.maker.handle})` : product.makerId}
                        </p>
                      </div>
                      <span className={`status-pill status-${product.status}`}>{product.status.replace('_', ' ')}</span>
                    </div>

                    <p>{product.tagline}</p>
                    <p className="field-help">{product.description}</p>
                    <p className="field-help">
                      URL: {product.websiteUrl} · Pricing: {product.pricing} · Categories:{' '}
                      {product.categories.join(', ') || 'none'}
                      {(product.platforms?.length ?? 0) > 0
                        ? ` · Platforms: ${product.platforms!.join(', ')}`
                        : product.platform
                          ? ` · Platform: ${product.platform}`
                          : ''}
                    </p>
                    {(product.technologies?.length ?? 0) > 0 && (
                      <p className="field-help">
                        <strong>Built with:</strong> {product.technologies!.join(', ')}
                      </p>
                    )}
                    {product.audience && (
                      <p className="field-help">
                        <strong>Target audience:</strong> {product.audience}
                      </p>
                    )}
                    {product.alternatives && (
                      <p className="field-help">
                        <strong>Compared with:</strong> {product.alternatives}
                      </p>
                    )}
                    {product.socialLinks && Object.keys(product.socialLinks).length > 0 && (
                      <p className="field-help">
                        <strong>Social links:</strong>{' '}
                        {Object.entries(product.socialLinks)
                          .map(([key, url]) => `${key}: ${url}`)
                          .join(' · ')}
                      </p>
                    )}
                    {product.launchComment && (
                      <p className="field-help">
                        <strong>Private launch comment:</strong> {product.launchComment}
                      </p>
                    )}

                    {product.assets.length > 0 && (
                      <div className="asset-grid">
                        {product.assets.map(asset => (
                          <div className="asset-card" key={asset.id}>
                            {asset.signedUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={asset.signedUrl} alt={asset.altText || `${asset.kind} asset`} />
                            ) : (
                              <div className="asset-placeholder">{asset.kind}</div>
                            )}
                            <div className="asset-meta">
                              <span>
                                {asset.kind} · {asset.status}
                              </span>
                              <div className="moderation-mini-actions">
                                <button
                                  type="button"
                                  className="quiet-link"
                                  disabled={busy || asset.status === 'approved'}
                                  onClick={() =>
                                    void sendCommand(
                                      {
                                        command: 'asset_status',
                                        productId: product.id,
                                        assetId: asset.id,
                                        assetStatus: 'approved',
                                      },
                                      'Asset approved.',
                                    )
                                  }
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  className="quiet-link"
                                  disabled={busy || asset.status === 'rejected'}
                                  onClick={() =>
                                    void sendCommand(
                                      {
                                        command: 'asset_status',
                                        productId: product.id,
                                        assetId: asset.id,
                                        assetStatus: 'rejected',
                                      },
                                      'Asset rejected.',
                                    )
                                  }
                                >
                                  Reject
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {editingId === product.id && editForm ? (
                      <div className="moderation-edit-box">
                        <h4>Edit product metadata</h4>
                        <div className="form-two-col">
                          <label className="form-field">
                            Name
                            <input
                              value={editForm.name}
                              onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                            />
                          </label>
                          <label className="form-field">
                            Category
                            <select
                              value={editForm.category}
                              onChange={e => setEditForm({ ...editForm, category: e.target.value })}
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
                          Website URL
                          <input
                            value={editForm.websiteUrl}
                            onChange={e => setEditForm({ ...editForm, websiteUrl: e.target.value })}
                          />
                        </label>
                        <label className="form-field">
                          Tagline
                          <input
                            value={editForm.tagline}
                            onChange={e => setEditForm({ ...editForm, tagline: e.target.value })}
                          />
                        </label>
                        <label className="form-field">
                          Description
                          <textarea
                            rows={3}
                            value={editForm.description}
                            onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                          />
                        </label>
                        <div className="form-actions">
                          <button
                            type="button"
                            className="button button-small"
                            disabled={busy}
                            onClick={async () => {
                              const ok = await sendCommand(
                                {
                                  command: 'edit',
                                  productId: product.id,
                                  data: {
                                    ...editForm,
                                    categories: [
                                      editForm.category,
                                      ...product.categories.filter(c => c !== editForm.category),
                                    ].slice(0, 3),
                                    platforms: product.platforms,
                                    technologies: product.technologies,
                                    socialLinks: product.socialLinks,
                                    alternatives: product.alternatives ?? '',
                                    launchComment: product.launchComment ?? '',
                                    features: product.features,
                                  },
                                  makerNote: makerNotes[product.id] ?? '',
                                  internalNote: internalNotes[product.id] ?? '',
                                },
                                `Saved copy edits for ${editForm.name}.`,
                              );
                              if (ok) {
                                setEditingId(null);
                                setEditForm(null);
                              }
                            }}
                          >
                            Save copy edits
                          </button>
                          <button
                            type="button"
                            className="button button-small button-secondary"
                            onClick={() => {
                              setEditingId(null);
                              setEditForm(null);
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : null}

                    <div className="form-two-col">
                      <label className="form-field">
                        Note shown to maker (required when rejecting)
                        <input
                          value={makerNotes[product.id] ?? ''}
                          placeholder="Clear explanation or revision guidance"
                          onChange={e => setMakerNotes({ ...makerNotes, [product.id]: e.target.value })}
                        />
                      </label>
                      <label className="form-field">
                        Internal staff note (admin-only)
                        <input
                          value={internalNotes[product.id] ?? ''}
                          placeholder="Internal verification note"
                          onChange={e => setInternalNotes({ ...internalNotes, [product.id]: e.target.value })}
                        />
                      </label>
                    </div>

                    <div className="form-actions">
                      <button
                        type="button"
                        className="button button-small"
                        disabled={busy || product.status === 'approved'}
                        onClick={() =>
                          void sendCommand(
                            {
                              command: 'approve',
                              productId: product.id,
                              approvePendingAssets: true,
                              makerNote: makerNotes[product.id] ?? '',
                              internalNote: internalNotes[product.id] ?? '',
                            },
                            `${product.name} approved.`,
                          )
                        }
                      >
                        <Check size={14} /> Approve
                      </button>
                      <button
                        type="button"
                        className="button button-small button-secondary"
                        disabled={busy}
                        onClick={() => {
                          const reason = (makerNotes[product.id] ?? '').trim();
                          if (reason.length < 5) {
                            setStatusMessage('Enter at least 5 characters in "Note shown to maker" before rejecting.');
                            return;
                          }
                          void sendCommand(
                            {
                              command: 'reject',
                              productId: product.id,
                              makerNote: reason,
                              internalNote: internalNotes[product.id] ?? '',
                            },
                            `${product.name} rejected with maker note.`,
                          );
                        }}
                      >
                        <X size={14} /> Reject
                      </button>
                      <button
                        type="button"
                        className="button button-small button-secondary"
                        disabled={busy}
                        onClick={() => startEdit(product)}
                      >
                        <Pencil size={14} /> Edit copy
                      </button>
                      {product.status !== 'hidden' ? (
                        <button
                          type="button"
                          className="button button-small button-secondary"
                          disabled={busy}
                          onClick={() =>
                            void sendCommand(
                              {
                                command: 'hide',
                                productId: product.id,
                                makerNote: makerNotes[product.id] ?? '',
                                internalNote: internalNotes[product.id] ?? '',
                              },
                              `${product.name} hidden.`,
                            )
                          }
                        >
                          <EyeOff size={14} /> Hide
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="button button-small button-secondary"
                            disabled={busy}
                            onClick={() =>
                              void sendCommand(
                                {
                                  command: 'restore',
                                  productId: product.id,
                                  toStatus: 'pending_review',
                                  makerNote: makerNotes[product.id] ?? '',
                                  internalNote: internalNotes[product.id] ?? '',
                                },
                                `${product.name} restored to pending review.`,
                              )
                            }
                          >
                            <RotateCcw size={14} /> Restore to review
                          </button>
                          <button
                            type="button"
                            className="button button-small button-secondary"
                            disabled={busy}
                            onClick={() =>
                              void sendCommand(
                                {
                                  command: 'restore',
                                  productId: product.id,
                                  toStatus: 'approved',
                                  makerNote: makerNotes[product.id] ?? '',
                                  internalNote: internalNotes[product.id] ?? '',
                                },
                                `${product.name} restored to approved.`,
                              )
                            }
                          >
                            <RotateCcw size={14} /> Restore to approved
                          </button>
                        </>
                      )}
                    </div>

                    <details className="moderation-details">
                      <summary>Ownership transfer &amp; audit trail ({product.events.length} events)</summary>
                      <div className="moderation-transfer-row">
                        <input
                          placeholder="Target profile UUID for ownership transfer"
                          value={transferTargets[product.id] ?? ''}
                          onChange={e => setTransferTargets({ ...transferTargets, [product.id]: e.target.value })}
                        />
                        <button
                          type="button"
                          className="button button-small button-secondary"
                          disabled={busy}
                          onClick={() =>
                            void sendCommand(
                              {
                                command: 'transfer_ownership',
                                productId: product.id,
                                targetProfileId: (transferTargets[product.id] ?? '').trim(),
                                makerNote: makerNotes[product.id] ?? undefined,
                                internalNote: internalNotes[product.id] ?? undefined,
                              },
                              'Product ownership transferred.',
                            )
                          }
                        >
                          Transfer ownership
                        </button>
                      </div>
                      <ul className="audit-list">
                        {product.events.map(ev => (
                          <li key={ev.id}>
                            <strong>{ev.action}</strong>{' '}
                            {ev.fromStatus || ev.toStatus
                              ? `(${ev.fromStatus ?? 'none'} → ${ev.toStatus ?? 'none'})`
                              : ''}{' '}
                            {ev.makerNote ? `— Maker note: ${ev.makerNote}` : ''}{' '}
                            <span className="field-help">{new Date(ev.createdAt).toLocaleString()}</span>
                          </li>
                        ))}
                        {product.internalNotes.map(n => (
                          <li key={n.id}>
                            <ShieldAlert size={12} /> <em>Internal:</em> {n.note}
                          </li>
                        ))}
                      </ul>
                    </details>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="moderation-section">
            <h2>Product &amp; ownership reports ({reports.length})</h2>
            {reports.length === 0 ? (
              <p className="field-help">No reports have been submitted.</p>
            ) : (
              <div className="account-drafts-list">
                {reports.map(report => (
                  <article className="reference-card moderation-card" key={report.id}>
                    <div className="moderation-card-head">
                      <div>
                        <h3>
                          Report: {report.reason.replace('_', ' ')} ({report.status})
                        </h3>
                        <p className="field-help">
                          Product ID: <code>{report.productId}</code> · Reporter: @{report.reporter.handle} (
                          <code>{report.reporter.id}</code>)
                        </p>
                      </div>
                      <span className={`status-pill status-${report.status}`}>{report.status}</span>
                    </div>
                    <p>{report.details}</p>
                    {report.evidenceUrl && <p className="field-help">Evidence: {report.evidenceUrl}</p>}
                    <label className="form-field">
                      Resolution note
                      <input
                        value={reportNotes[report.id] ?? report.resolutionNote ?? ''}
                        placeholder="Decision summary"
                        onChange={e => setReportNotes({ ...reportNotes, [report.id]: e.target.value })}
                      />
                    </label>
                    <div className="form-actions">
                      <button
                        type="button"
                        className="button button-small button-secondary"
                        disabled={busy}
                        onClick={() =>
                          void sendCommand(
                            {
                              command: 'resolve_report',
                              reportId: report.id,
                              status: 'reviewing',
                              resolutionNote: reportNotes[report.id] ?? '',
                            },
                            'Report marked reviewing.',
                          )
                        }
                      >
                        Mark reviewing
                      </button>
                      <button
                        type="button"
                        className="button button-small"
                        disabled={busy}
                        onClick={() =>
                          void sendCommand(
                            {
                              command: 'resolve_report',
                              reportId: report.id,
                              status: 'resolved',
                              resolutionNote: reportNotes[report.id] ?? '',
                            },
                            'Report resolved.',
                          )
                        }
                      >
                        Resolve
                      </button>
                      <button
                        type="button"
                        className="button button-small button-secondary"
                        disabled={busy}
                        onClick={() =>
                          void sendCommand(
                            {
                              command: 'resolve_report',
                              reportId: report.id,
                              status: 'dismissed',
                              resolutionNote: reportNotes[report.id] ?? '',
                            },
                            'Report dismissed.',
                          )
                        }
                      >
                        Dismiss
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
      <p className="field-help">Valid queue states: {PRODUCT_STATUSES.join(', ')}.</p>
    </div>
  );
}
