'use client';

import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';

export interface DraftAssetItem {
  id: string;
  draftId: string;
  kind: 'logo' | 'screenshot';
  mimeType: string;
  byteSize: number;
  altText: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  signedUrl: string | null;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DraftAssets({
  draftId,
  mode = 'all',
  onAssetsChange,
}: {
  draftId?: string;
  mode?: 'all' | 'logo' | 'screenshots';
  onAssetsChange?: (assets: DraftAssetItem[]) => void;
}): React.JSX.Element {
  const [assets, setAssets] = useState<DraftAssetItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [unavailable, setUnavailable] = useState(false);

  const loadAssets = useCallback(async (targetDraftId: string): Promise<void> => {
    try {
      const response = await fetch(`/api/account/drafts/assets?draftId=${encodeURIComponent(targetDraftId)}`, {
        cache: 'no-store',
      });
      const result = await response.json().catch(() => ({}));
      if (response.status === 503 && result.error === 'ASSETS_NOT_CONFIGURED') {
        setUnavailable(true);
        return;
      }
      if (!response.ok) throw new Error();
      setUnavailable(false);
      setAssets(result.assets ?? []);
    } catch {
      setStatus('Could not load draft assets right now.');
    }
  }, []);

  useEffect(() => {
    if (!draftId) {
      setAssets([]);
      onAssetsChange?.([]);
      return;
    }
    void loadAssets(draftId);
  }, [draftId, loadAssets, onAssetsChange]);

  useEffect(() => {
    onAssetsChange?.(assets);
  }, [assets, onAssetsChange]);

  async function handleUpload(kind: 'logo' | 'screenshot', event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !draftId || busy) return;

    if (file.size > 5 * 1024 * 1024) {
      setStatus('Images must be 5 MB or smaller.');
      return;
    }

    setBusy(true);
    setStatus(`Uploading ${kind}…`);
    try {
      const form = new FormData();
      form.append('draftId', draftId);
      form.append('kind', kind);
      form.append('file', file);

      const response = await fetch('/api/account/drafts/assets', { method: 'POST', body: form });
      const result = await response.json().catch(() => ({}));
      if (response.status === 503 && result.error === 'ASSETS_NOT_CONFIGURED') {
        setUnavailable(true);
        setStatus('Draft image storage is not enabled on this database yet (migration 005 pending).');
        return;
      }
      if (!response.ok) {
        throw new Error(result.message || 'Image upload failed. Check file format and size.');
      }
      if (result.asset) {
        setAssets(current => [...current, result.asset as DraftAssetItem]);
      } else {
        await loadAssets(draftId);
      }
      setStatus(`${kind === 'logo' ? 'Logo' : 'Screenshot'} uploaded privately to your draft.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Image upload failed.');
    } finally {
      setBusy(false);
    }
  }

  async function removeAsset(assetId: string): Promise<void> {
    if (!draftId || busy) return;
    setBusy(true);
    try {
      const response = await fetch('/api/account/drafts/assets', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: assetId }),
      });
      if (!response.ok) throw new Error();
      setAssets(current => current.filter(item => item.id !== assetId));
      setStatus('Image removed from your draft.');
    } catch {
      setStatus('Could not remove that image. Reload to check.');
    } finally {
      setBusy(false);
    }
  }

  const logos = assets.filter(a => a.kind === 'logo');
  const screenshots = assets.filter(a => a.kind === 'screenshot');
  const showLogo = mode === 'all' || mode === 'logo';
  const showScreenshots = mode === 'all' || mode === 'screenshots';
  const visibleAssets = mode === 'logo' ? logos : mode === 'screenshots' ? screenshots : assets;
  const heading =
    mode === 'logo' ? 'Product logo' : mode === 'screenshots' ? 'Product screenshots' : 'Logo & screenshots';
  const emptyGuidance =
    mode === 'logo'
      ? 'Save this preparation as an account draft in Step 4 to attach a private logo (PNG, JPEG, WebP, or AVIF up to 5 MB).'
      : mode === 'screenshots'
        ? 'Save this preparation as an account draft in Step 4 to attach up to 4 private screenshots (PNG, JPEG, WebP, or AVIF up to 5 MB each).'
        : 'Save your account draft first to attach a logo and up to 4 screenshots.';

  return (
    <section className="asset-upload-panel" aria-labelledby={`draft-assets-heading-${mode}`}>
      <div className="asset-upload-header">
        <div>
          <h3 id={`draft-assets-heading-${mode}`}>{heading}</h3>
          <p>PNG, JPEG, WebP, or AVIF up to 5 MB. Private to your account until published.</p>
        </div>
      </div>

      {!draftId ? (
        <p className="field-help">{emptyGuidance}</p>
      ) : unavailable ? (
        <p className="field-help">
          Draft image storage is not enabled on this database yet (migration 005 pending). Your text draft is safely saved.
        </p>
      ) : (
        <>
          <div className="asset-upload-controls">
            {showLogo && (
              <label className={`button button-secondary asset-picker ${logos.length >= 1 || busy ? 'is-disabled' : ''}`}>
                <ImagePlus size={15} />
                <span>{logos.length >= 1 ? 'Logo attached (1/1)' : 'Upload logo'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                  disabled={logos.length >= 1 || busy}
                  onChange={e => void handleUpload('logo', e)}
                  className="sr-only"
                />
              </label>
            )}
            {showScreenshots && (
              <label
                className={`button button-secondary asset-picker ${screenshots.length >= 4 || busy ? 'is-disabled' : ''}`}
              >
                <ImagePlus size={15} />
                <span>
                  {screenshots.length >= 4
                    ? 'Screenshots full (4/4)'
                    : `Upload screenshot (${screenshots.length}/4)`}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                  disabled={screenshots.length >= 4 || busy}
                  onChange={e => void handleUpload('screenshot', e)}
                  className="sr-only"
                />
              </label>
            )}
          </div>

          {visibleAssets.length > 0 && (
            <div className="asset-grid">
              {visibleAssets.map(asset => (
                <div className="asset-card" key={asset.id}>
                  {asset.signedUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={asset.signedUrl} alt={asset.altText || `${asset.kind} preview`} />
                  ) : (
                    <div className="asset-placeholder">{asset.kind}</div>
                  )}
                  <div className="asset-meta">
                    <span>
                      {asset.kind} · {formatBytes(asset.byteSize)}
                    </span>
                    <button
                      type="button"
                      className="quiet-link"
                      disabled={busy}
                      onClick={() => void removeAsset(asset.id)}
                      aria-label={`Remove ${asset.kind}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {status && (
        <p className="field-help" role="status" aria-live="polite">
          {status}
        </p>
      )}
    </section>
  );
}
