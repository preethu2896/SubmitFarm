import { Globe, MessageSquare, Image as ImageIcon } from 'lucide-react';
import { getCategory } from '@/lib/catalog';
import { SOCIAL_PLATFORM_CONFIG, type ProductDraft } from '@/lib/drafts';
import type { DraftAssetItem } from '@/components/draft-assets';
import { SocialPlatformIcon } from '@/components/submit/social-icons';

export interface PreviewMedia {
  favicon: string | null;
  ogImage: string | null;
  screenshots?: string[];
}

function displayHost(website: string): string {
  try {
    return new URL(website).hostname.replace(/^www\./, '');
  } catch {
    return website.trim() || 'yourproduct.com';
  }
}

export function ProductListingPreview({
  draft,
  scrapePreview,
  uploadedAssets = [],
  variant = 'sidebar',
}: {
  draft: ProductDraft;
  scrapePreview?: PreviewMedia | null;
  uploadedAssets?: DraftAssetItem[];
  variant?: 'sidebar' | 'expanded';
}): React.JSX.Element {
  const name = draft.name.trim() || 'Untitled product';
  const tagline = draft.tagline.trim() || 'Your one-line tagline will appear here.';
  const description = draft.description.trim();
  const categories = draft.categories.length > 0 ? draft.categories : draft.category ? [draft.category] : [];
  const uploadedLogo = uploadedAssets.find(asset => asset.kind === 'logo' && asset.signedUrl)?.signedUrl ?? null;
  const uploadedScreenshots = uploadedAssets.filter(asset => asset.kind === 'screenshot' && asset.signedUrl);
  const logoSrc = uploadedLogo || scrapePreview?.favicon || null;
  const siteScreenshots = scrapePreview?.screenshots?.filter(Boolean) ?? [];
  const primaryHeroImage =
    uploadedScreenshots[0]?.signedUrl || scrapePreview?.ogImage || siteScreenshots[0] || null;
  const activeSocials = SOCIAL_PLATFORM_CONFIG.filter(cfg => Boolean(draft.socialLinks[cfg.key]?.trim()));
  const host = displayHost(draft.website);
  const slugLabel = draft.slug.trim() || 'your-product';

  const isExpanded = variant === 'expanded';

  const boardPreview = (
    <section className="preview-group" aria-label="On the board preview">
        <span className="preview-group-label">Discovery card</span>
        <div className="board-preview-frame">
          <article className="board-preview-card">
            <div className="board-preview-logo" aria-hidden="true">
              {logoSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoSrc} alt="" referrerPolicy="no-referrer" />
              ) : (
                <span>{name.charAt(0).toUpperCase()}</span>
              )}
            </div>
            <div className="board-preview-copy">
              <strong>{name}</strong>
              <p>{tagline}</p>
              <div className="board-preview-meta">
                {categories.length > 0 ? (
                  <span className="preview-board-meta-line">
                    {getCategory(categories[0])?.name ?? categories[0]} · {draft.pricing}
                  </span>
                ) : (
                  <span className="preview-board-meta-line">{draft.pricing}</span>
                )}
              </div>
            </div>
          </article>
        </div>
      </section>
  );

  return (
    <div className={`listing-preview-stack ${isExpanded ? 'is-expanded' : ''}`}>
      {isExpanded ? (
        <div className="preview-privacy-bar">
          <span className="status-pill">Private preview</span>
          <span className="field-help">Unpublished · Live edits only</span>
        </div>
      ) : (
        <span className="sr-only">Private preview · Unpublished · Live edits only</span>
      )}

      {!isExpanded && boardPreview}

      <section className="preview-group" aria-label="Your product page preview">
        <span className="preview-group-label">Product page</span>
        <article className="product-page-preview-card">
          <header className="preview-page-masthead">
            <div className="preview-page-identity">
              <div className="board-preview-logo small" aria-hidden="true">
                {logoSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logoSrc} alt="" referrerPolicy="no-referrer" />
                ) : (
                  <span>{name.charAt(0).toUpperCase()}</span>
                )}
              </div>
              <div className="preview-page-identity-copy">
                <h3 className="preview-product-name">{name}</h3>
                <p>{tagline}</p>
              </div>
            </div>
            <div className="preview-source"><Globe size={12} aria-hidden="true" /><span>{host}</span></div>
          </header>
          <div className="preview-hero-media">
            {primaryHeroImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={primaryHeroImage} alt={`${name} visual preview`} referrerPolicy="no-referrer" />
            ) : (
              <div className="preview-hero-fallback">
                <ImageIcon size={22} aria-hidden="true" />
                <span>No image added yet</span>
              </div>
            )}
          </div>

          {isExpanded && uploadedScreenshots.length > 1 && (
            <div className="preview-thumb-strip">
              {uploadedScreenshots.map((shot, idx) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={shot.id} src={shot.signedUrl!} alt={`${name} screenshot ${idx + 1}`} />
              ))}
            </div>
          )}
          {isExpanded && uploadedScreenshots.length === 0 && siteScreenshots.length > 1 && (
            <div className="preview-thumb-strip">
              {siteScreenshots.map((src, idx) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt={`${name} site image ${idx + 1}`} referrerPolicy="no-referrer" />
              ))}
            </div>
          )}

          <div className="preview-page-body">


            {description && (
              <p className={`preview-description ${isExpanded ? 'is-full' : ''}`}>{description}</p>
            )}

            {categories.length > 0 && (
              <div className="preview-pills-row">
                {categories.map((slug, idx) => (
                  <span
                    key={slug}
                    className={`preview-tag ${idx === 1 ? 'is-secondary' : idx >= 2 ? 'is-tertiary' : ''}`}
                  >
                    {getCategory(slug)?.name ?? slug}
                  </span>
                ))}
              </div>
            )}

            <div className="preview-page-meta-line">
              <span>{draft.pricing}</span>
              {draft.platforms.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{(isExpanded ? draft.platforms : draft.platforms.slice(0, 3)).join(' · ')}</span>
                </>
              )}
            </div>

            {isExpanded && draft.technologies.length > 0 && (
              <div className="preview-detail-block">
                <span>Built with</span>
                <div className="preview-pills-row">
                  {draft.technologies.map(tech => (
                    <span key={tech} className="preview-tag is-neutral">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {isExpanded && draft.audience.trim() && (
              <div className="preview-detail-block">
                <span>Who it is for</span>
                <p>{draft.audience}</p>
              </div>
            )}

            {isExpanded && draft.alternatives.trim() && (
              <div className="preview-detail-block">
                <span>Compared with</span>
                <p>{draft.alternatives}</p>
              </div>
            )}

            {isExpanded && activeSocials.length > 0 && (
              <div className="preview-detail-block">
                <span>Links</span>
                <div className="preview-social-row">
                  {activeSocials.map(cfg => (
                    <span key={cfg.key} className="preview-social-pill">
                      <SocialPlatformIcon platform={cfg.key} />
                      <span>{cfg.label}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {isExpanded && (
              <div className="preview-slug-line">
                <Globe size={13} aria-hidden="true" />
                <span>/products/{slugLabel}</span>
              </div>
            )}

            {isExpanded && draft.launchComment.trim() && (
              <div className="preview-comment-box">
                <div className="preview-comment-head">
                  <MessageSquare size={13} aria-hidden="true" />
                  <span>Private launch comment draft (public posting deferred)</span>
                </div>
                <p>{draft.launchComment}</p>
              </div>
            )}
          </div>
        </article>
      </section>
      {isExpanded && boardPreview}
    </div>
  );
}
