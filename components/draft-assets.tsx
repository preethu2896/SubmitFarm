'use client';

import { useCallback, useEffect, useMemo, useState, type ChangeEvent } from 'react';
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

export const MAX_DRAFT_ASSET_BYTES = 5 * 1024 * 1024;
export const MAX_DRAFT_SCREENSHOTS = 4;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export interface UseDraftAssetsResult {
  assets: DraftAssetItem[];
  logoAssets: DraftAssetItem[];
  screenshotAssets: DraftAssetItem[];
  busy: boolean;
  status: string;
  setStatus: (msg: string) => void;
  unavailable: boolean;
  uploadLogo: (file: File) => Promise<boolean>;
  uploadScreenshots: (files: FileList | File[]) => Promise<number>;
  removeAsset: (assetId: string) => Promise<boolean>;
}

export function useDraftAssets(draftId?: string): UseDraftAssetsResult {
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
      setUnavailable(false);
      setStatus('');
      return;
    }
    void loadAssets(draftId);
  }, [draftId, loadAssets]);

  const postAsset = useCallback(
    async (kind: 'logo' | 'screenshot', file: File): Promise<DraftAssetItem | null> => {
      if (!draftId) return null;
      if (file.size > MAX_DRAFT_ASSET_BYTES) {
        throw new Error('Images must be 5 MB or smaller.');
      }
      const form = new FormData();
      form.append('draftId', draftId);
      form.append('kind', kind);
      form.append('file', file);

      const response = await fetch('/api/account/drafts/assets', { method: 'POST', body: form });
      const result = await response.json().catch(() => ({}));
      if (response.status === 503 && result.error === 'ASSETS_NOT_CONFIGURED') {
        setUnavailable(true);
        throw new Error('Draft image storage is not enabled on this database yet (migration 005 pending).');
      }
      if (!response.ok) {
        throw new Error(result.message || 'Image upload failed. Check file format and size.');
      }
      return (result.asset as DraftAssetItem | undefined) ?? null;
    },
    [draftId],
  );

  const deleteAssetRequest = useCallback(async (assetId: string): Promise<void> => {
    const response = await fetch('/api/account/drafts/assets', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: assetId }),
    });
    if (!response.ok) {
      throw new Error('Could not remove that image. Reload to check.');
    }
  }, []);

  const uploadLogo = useCallback(
    async (file: File): Promise<boolean> => {
      if (!draftId || busy) return false;
      if (file.size > MAX_DRAFT_ASSET_BYTES) {
        setStatus('Images must be 5 MB or smaller.');
        return false;
      }
      const existingLogos = assets.filter(item => item.kind === 'logo');
      setBusy(true);
      setStatus(existingLogos.length > 0 ? 'Replacing logo…' : 'Uploading logo…');
      try {
        // Upload replacement first so an interrupted upload does not lose the existing logo.
        const uploaded = await postAsset('logo', file);
        for (const oldLogo of existingLogos) {
          await deleteAssetRequest(oldLogo.id);
        }
        if (uploaded && existingLogos.length === 0) {
          setAssets(current => [...current, uploaded]);
        } else {
          await loadAssets(draftId);
        }
        setStatus('Logo saved privately to your draft.');
        return true;
      } catch (error) {
        setStatus(error instanceof Error ? error.message : 'Image upload failed.');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [assets, busy, deleteAssetRequest, draftId, loadAssets, postAsset],
  );

  const uploadScreenshots = useCallback(
    async (rawFiles: FileList | File[]): Promise<number> => {
      if (!draftId || busy) return 0;
      const files = Array.from(rawFiles);
      if (files.length === 0) return 0;

      const currentCount = assets.filter(item => item.kind === 'screenshot').length;
      const remainingSlots = Math.max(0, MAX_DRAFT_SCREENSHOTS - currentCount);
      if (remainingSlots <= 0) {
        setStatus(`You can upload up to ${MAX_DRAFT_SCREENSHOTS} screenshots.`);
        return 0;
      }

      const candidates = files.slice(0, remainingSlots);
      const skippedOverflow = files.length > remainingSlots;
      setBusy(true);
      setStatus('Uploading screenshot…');

      let uploadedCount = 0;
      let lastError = '';
      try {
        for (const file of candidates) {
          try {
            const uploaded = await postAsset('screenshot', file);
            if (uploaded) {
              setAssets(current => [...current, uploaded]);
            }
            uploadedCount += 1;
          } catch (error) {
            lastError = error instanceof Error ? error.message : 'Image upload failed.';
            if (unavailable) break;
          }
        }
        if (uploadedCount > 0) {
          await loadAssets(draftId);
          setStatus(
            lastError
              ? `Uploaded ${uploadedCount} image${uploadedCount === 1 ? '' : 's'}. ${lastError}`
              : skippedOverflow
                ? `Uploaded ${uploadedCount} image${uploadedCount === 1 ? '' : 's'} (maximum ${MAX_DRAFT_SCREENSHOTS} screenshots reached).`
                : `Screenshot${uploadedCount === 1 ? '' : 's'} saved privately to your draft.`,
          );
        } else if (lastError) {
          setStatus(lastError);
        }
      } finally {
        setBusy(false);
      }
      return uploadedCount;
    },
    [assets, busy, draftId, loadAssets, postAsset, unavailable],
  );

  const removeAsset = useCallback(
    async (assetId: string): Promise<boolean> => {
      if (!draftId || busy) return false;
      setBusy(true);
      try {
        await deleteAssetRequest(assetId);
        setAssets(current => current.filter(item => item.id !== assetId));
        setStatus('Image removed from your draft.');
        return true;
      } catch (error) {
        setStatus(error instanceof Error ? error.message : 'Could not remove that image. Reload to check.');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [busy, deleteAssetRequest, draftId],
  );

  const logoAssets = useMemo(() => assets.filter(item => item.kind === 'logo'), [assets]);
  const screenshotAssets = useMemo(() => assets.filter(item => item.kind === 'screenshot'), [assets]);

  return {
    assets,
    logoAssets,
    screenshotAssets,
    busy,
    status,
    setStatus,
    unavailable,
    uploadLogo,
    uploadScreenshots,
    removeAsset,
  };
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
  const {
    assets,
    logoAssets,
    screenshotAssets,
    busy,
    status,
    unavailable,
    uploadLogo,
    uploadScreenshots,
    removeAsset,
  } = useDraftAssets(draftId);

  useEffect(() => {
    onAssetsChange?.(assets);
  }, [assets, onAssetsChange]);

  async function handleFileInput(kind: 'logo' | 'screenshot', event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const files = event.target.files ? Array.from(event.target.files) : [];
    event.target.value = '';
    if (files.length === 0) return;
    if (kind === 'logo') {
      await uploadLogo(files[0]);
    } else {
      await uploadScreenshots(files);
    }
  }

  const showLogo = mode === 'all' || mode === 'logo';
  const showScreenshots = mode === 'all' || mode === 'screenshots';
  const visibleAssets = mode === 'logo' ? logoAssets : mode === 'screenshots' ? screenshotAssets : assets;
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
              <label className={`button button-secondary asset-picker ${busy ? 'is-disabled' : ''}`}>
                <ImagePlus size={15} />
                <span>{logoAssets.length >= 1 ? 'Replace logo' : 'Upload logo'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                  disabled={busy}
                  onChange={e => void handleFileInput('logo', e)}
                  className="sr-only"
                />
              </label>
            )}
            {showScreenshots && (
              <label
                className={`button button-secondary asset-picker ${screenshotAssets.length >= MAX_DRAFT_SCREENSHOTS || busy ? 'is-disabled' : ''}`}
              >
                <ImagePlus size={15} />
                <span>
                  {screenshotAssets.length >= MAX_DRAFT_SCREENSHOTS
                    ? 'Screenshots full (4/4)'
                    : `Upload screenshot (${screenshotAssets.length}/4)`}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                  multiple
                  disabled={screenshotAssets.length >= MAX_DRAFT_SCREENSHOTS || busy}
                  onChange={e => void handleFileInput('screenshot', e)}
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
