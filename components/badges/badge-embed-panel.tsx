'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  BADGE_ASSET_FILES,
  BADGE_HEIGHT,
  BADGE_THEMES,
  BADGE_TYPES,
  BADGE_WIDTH,
  badgeAltText,
  buildBadgeHtmlSnippet,
  buildBadgeMarkdownSnippet,
  requiredRankForBadgeType,
  type BadgeTheme,
  type BadgeType,
} from '@/lib/badges';

const TYPE_OPTIONS: Array<{ type: BadgeType; shortLabel: string }> = [
  { type: 'featured', shortLabel: 'Featured' },
  { type: 'first', shortLabel: '#1 Winner' },
  { type: 'second', shortLabel: '#2 Winner' },
  { type: 'third', shortLabel: '#3 Winner' },
];

export function BadgeEmbedPanel({
  slug,
  productName,
  eligible,
  earnedWinnerRank = null,
}: {
  slug: string;
  productName: string;
  eligible: boolean;
  earnedWinnerRank?: 1 | 2 | 3 | null;
}): React.JSX.Element {
  const [theme, setTheme] = useState<BadgeTheme>('light');
  const [type, setType] = useState<BadgeType>('featured');
  const [copiedKind, setCopiedKind] = useState<'html' | 'markdown' | null>(null);

  const htmlCode = buildBadgeHtmlSnippet({ slug, productName, theme, type });
  const markdownCode = buildBadgeMarkdownSnippet({ slug, productName, theme, type });
  const previewSrc = `/badges/${BADGE_ASSET_FILES[type][theme]}`;

  async function copyCode(kind: 'html' | 'markdown', value: string): Promise<void> {
    if (!eligible) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKind(kind);
      setTimeout(() => {
        setCopiedKind(current => (current === kind ? null : current));
      }, 2000);
    } catch {
      setCopiedKind(null);
    }
  }

  function isTypeAvailable(candidate: BadgeType): boolean {
    if (!eligible) return false;
    const needed = requiredRankForBadgeType(candidate);
    return needed === null || earnedWinnerRank === needed;
  }

  return (
    <section className="badge-embed-panel" aria-label={`Embed badge for ${productName}`}>
      <div className="badge-embed-head">
        <div>
          <h4>Embed SubmitFarm badge</h4>
          <p className="field-help">
            {eligible
              ? 'Copy an HTML or Markdown badge for your website or README.'
              : 'Live embed badges activate once your product is published.'}
          </p>
        </div>
        <div className="badge-theme-toggle" role="group" aria-label="Badge theme">
          {BADGE_THEMES.map(option => (
            <button
              key={option}
              type="button"
              aria-pressed={theme === option}
              className={`badge-toggle-btn ${theme === option ? 'is-active' : ''}`}
              onClick={() => setTheme(option)}
            >
              {option === 'light' ? 'Light' : 'Dark'}
            </button>
          ))}
        </div>
      </div>

      <div className="badge-type-pills" role="group" aria-label="Badge type">
        {TYPE_OPTIONS.filter(item => BADGE_TYPES.includes(item.type)).map(option => {
          const available = isTypeAvailable(option.type);
          const lockedReason =
            requiredRankForBadgeType(option.type) !== null ? 'Available after verified weekly rank' : undefined;
          return (
            <button
              key={option.type}
              type="button"
              aria-pressed={type === option.type}
              disabled={!available}
              title={lockedReason}
              className={`badge-toggle-btn ${type === option.type ? 'is-active' : ''}`}
              onClick={() => {
                if (available) setType(option.type);
              }}
            >
              {option.shortLabel}
              {!available && requiredRankForBadgeType(option.type) !== null ? ' (Locked)' : ''}
            </button>
          );
        })}
      </div>

      <div className={`badge-preview-stage theme-${theme}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={previewSrc}
          alt={badgeAltText(productName, type)}
          width={BADGE_WIDTH}
          height={BADGE_HEIGHT}
        />
      </div>

      <p className="field-help">
        Winner badges (#1, #2, #3) stay locked until verified weekly launch results are earned.
      </p>

      {eligible && (
        <div className="badge-code-grid">
          <div className="badge-code-block">
            <div className="badge-code-head">
              <span>HTML</span>
              <button
                type="button"
                className="badge-copy-btn"
                onClick={() => void copyCode('html', htmlCode)}
              >
                {copiedKind === 'html' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                <span>{copiedKind === 'html' ? 'Copied' : 'Copy HTML'}</span>
              </button>
            </div>
            <pre>
              <code>{htmlCode}</code>
            </pre>
          </div>

          <div className="badge-code-block">
            <div className="badge-code-head">
              <span>Markdown</span>
              <button
                type="button"
                className="badge-copy-btn"
                onClick={() => void copyCode('markdown', markdownCode)}
              >
                {copiedKind === 'markdown' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                <span>{copiedKind === 'markdown' ? 'Copied' : 'Copy Markdown'}</span>
              </button>
            </div>
            <pre>
              <code>{markdownCode}</code>
            </pre>
          </div>
        </div>
      )}
    </section>
  );
}
