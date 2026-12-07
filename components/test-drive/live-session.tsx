'use client';

import { useCallback, useEffect, useState } from 'react';
import { Clock, ExternalLink, Play } from 'lucide-react';

interface EligibleProduct {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  websiteUrl: string;
  pricing: string;
  completedTestCount: number;
}

interface ActiveSession {
  sessionId: string;
  productId?: string;
  targetUrl: string;
  minimumSeconds: number;
  startedAt: string;
  minimumReadyAt: string;
  expiresAt: string;
}

export function LiveTestDriveWorkspace(): React.JSX.Element {
  const [products, setProducts] = useState<EligibleProduct[]>([]);
  const [active, setActive] = useState<ActiveSession | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [status, setStatus] = useState('Loading eligible products…');
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [busy, setBusy] = useState(false);

  const loadState = useCallback(async (): Promise<void> => {
    setLoading(true);
    setFailed(false);
    try {
      const response = await fetch('/api/test-drive/start', { cache: 'no-store', signal: AbortSignal.timeout(12000) });
      const result = await response.json().catch(() => ({}));
      if (response.status === 503 && result.error === 'TEST_DRIVE_NOT_CONFIGURED') {
        setUnavailable(true);
        setStatus('Live test-drives are not configured yet. Please try again after setup is complete.');
        return;
      }
      if (!response.ok) throw new Error();
      setUnavailable(false);
      setActive(result.activeSession ?? null);
      setProducts(result.eligibleProducts ?? []);
      setNowMs(Date.now());
      setStatus('');
    } catch {
      setFailed(true);
      setStatus('Could not load live test-drives. Please retry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadState();
  }, [loadState]);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNowMs(Date.now()), 500);
    return () => clearInterval(id);
  }, [active]);

  async function startSession(product: EligibleProduct): Promise<void> {
    if (busy) return;
    setBusy(true);
    try {
      const response = await fetch('/api/test-drive/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message || 'Could not start test-drive session.');
      }
      setActive({
        sessionId: result.sessionId,
        productId: product.id,
        targetUrl: result.targetUrl,
        minimumSeconds: result.minimumSeconds,
        startedAt: result.startedAt,
        minimumReadyAt: result.minimumReadyAt,
        expiresAt: result.expiresAt,
      });
      setNowMs(Date.now());
      setStatus(`Started signed 15-second session for ${product.name}. Any older active session was replaced.`);
    } catch (failure) {
      setStatus(failure instanceof Error ? failure.message : 'Could not start test-drive session.');
    } finally {
      setBusy(false);
    }
  }

  const remainingSeconds = active
    ? Math.max(0, Math.ceil((new Date(active.minimumReadyAt).getTime() - nowMs) / 1000))
    : 0;
  const expired = active ? nowMs >= new Date(active.expiresAt).getTime() : false;

  return (
    <div className="test-drive-workspace">
      {(failed || unavailable) && <button type="button" className="button button-secondary" disabled={loading} onClick={() => void loadState()}>Retry loading test-drives</button>}
      {status && (
        <p className="form-status" role="status" aria-live="polite">
          {status}
        </p>
      )}

      {!loading && !failed && !unavailable && active && !expired && (
        <section className="notice-box test-drive-active-card" aria-label="Active test-drive session">
          <div className="moderation-card-head">
            <div>
              <h2>Active signed session</h2>
              <p className="field-help">
                Session ID: <code>{active.sessionId}</code> · Expires at {new Date(active.expiresAt).toLocaleTimeString()}
              </p>
            </div>
            <span className="status-pill status-pending_review">
              <Clock size={12} />{' '}
              {remainingSeconds > 0 ? `${remainingSeconds}s remaining` : '15s server minimum reached'}
            </span>
          </div>
          <p className="field-help">
            Open the product in a new tab and explore what works or confuses you. Cross-origin attention is not monitored;
            the server only validates the signed challenge, session binding, and 15-second minimum interval.
          </p>
          <div className="form-actions">
            <a
              href={active.targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="button button-small"
            >
              Open product website <ExternalLink size={14} />
            </a>
          </div>
          <p className="field-help">
            Feedback submission and launch credits (<code>POST /api/test-drive/complete</code>) arrive in B08.
          </p>
        </section>
      )}

      {!loading && !failed && !unavailable && (
        <section className="moderation-section">
          <h2>Eligible published products ({products.length})</h2>
          {products.length === 0 ? (
            <div className="notice-box">
              <p>
                No live published products by other makers are eligible yet. Your own products, drafts, pending reviews,
                and fictional examples are excluded automatically.
              </p>
            </div>
          ) : (
            <div className="account-drafts-list">
              {products.map(product => (
                <article className="reference-card moderation-card" key={product.id}>
                  <div className="moderation-card-head">
                    <div>
                      <h3>{product.name}</h3>
                      <p className="field-help">
                        {product.pricing} · {product.completedTestCount} completed tests
                      </p>
                    </div>
                    <button
                      type="button"
                      className="button button-small"
                      disabled={busy}
                      onClick={() => void startSession(product)}
                    >
                      <Play size={14} /> Test product
                    </button>
                  </div>
                  <p>{product.tagline}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
