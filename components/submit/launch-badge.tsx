'use client';

import { Moon, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { launchBadgeUrls } from '@/lib/launch-badge';
import { BADGE_ASSET_FILES, BADGE_HEIGHT, BADGE_WIDTH, isValidBadgeSlug, type BadgeTheme } from '@/lib/badges';

export function LaunchBadge({ domain, website, slug, saved }: {
  domain: string;
  website: string;
  slug: string;
  saved?: { id: string; revision: number };
}) {
  const [theme, setTheme] = useState<BadgeTheme>('light');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [copyFeedback, setCopyFeedback] = useState('');
  const [verified, setVerified] = useState(false);
  const verificationRequested = useRef(false);
  const id = saved?.id;
  const revision = saved?.revision;
  const validSlug = isValidBadgeSlug(slug);
  const urls = launchBadgeUrls(slug);
  if (theme === 'dark') urls.image.searchParams.set('theme', 'dark');
  const imageSrc = urls.image.href.replaceAll('&', '&amp;');
  const snippet = `<a href="${urls.target.href}" target="_blank" rel="noopener"><img src="${imageSrc}" alt="Featured on SubmitFarm" width="${BADGE_WIDTH}" height="${BADGE_HEIGHT}" /></a>`;

  useEffect(() => {
    if (!id || !revision) return;
    const controller = new AbortController();
    fetch(`/api/account/drafts/badge?id=${id}&revision=${revision}`, { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(result => { if (result?.found === true && !controller.signal.aborted && !verificationRequested.current) setVerified(true); })
      .catch(() => { /* A saved result is optional. Verification can still be requested. */ });
    return () => controller.abort();
  }, [id, revision]);

  async function verify() {
    verificationRequested.current = true;
    setBusy(true);
    setVerified(false);
    setFeedback('Checking your website…');
    try {
      const response = await fetch(saved ? '/api/account/drafts/badge' : '/api/launch-badge-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(saved ? { id, revision } : { website, slug }),
      });
      const result = await response.json();
      if (response.ok) {
        setVerified(result.found === true);
        setFeedback(result.found ? '' : 'Badge not found. Add the embed code to this website and try again.');
      } else {
        const messages: Record<string, string> = {
          SAVE_DRAFT_FIRST: 'Save the latest version of your draft, then try again.',
          RATE_LIMITED: 'Too many checks. Wait a minute and try again.',
          WEBSITE_UNAVAILABLE: 'Could not read your public website. Check the URL and try again.',
        };
        setFeedback(messages[result.error] ?? 'Could not check your badge. Try again later.');
      }
    } catch {
      setFeedback('Could not check your badge. Try again later.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="launch-badge-panel" aria-label="Optional website badge">
      <div className="field-label-row">
        <div><strong>Our badge on {domain}</strong> <small className="field-help">Recommended</small></div>
        <div className="launch-badge-themes" role="group" aria-label="Badge theme">
          {(['light', 'dark'] as const).map(option => (
            <button key={option} type="button" className="launch-badge-theme"
              aria-pressed={theme === option} onClick={() => { setTheme(option); setCopyFeedback(''); }}>
              {option === 'light' ? <Sun size={14} aria-hidden="true" /> : <Moon size={14} aria-hidden="true" />}
              {option === 'light' ? 'Light' : 'Dark'}
            </button>
          ))}
        </div>
      </div>
      <p className="field-help">Optional. Add the badge to your site and verify it here before submitting.</p>
      <div className="launch-badge-embed">
        <div className={`launch-badge-image ${theme}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/badges/${BADGE_ASSET_FILES.featured[theme]}`} alt="Featured on SubmitFarm" width={BADGE_WIDTH} height={BADGE_HEIGHT} />
        </div>
        {validSlug ? <pre tabIndex={0} aria-label="Badge HTML"><code>{snippet}</code></pre> : <p>Choose a valid page address in Details to get the embed code.</p>}
      </div>
      <div className="form-actions">
        <button type="button" className="button button-small button-secondary" disabled={!website.trim() || !validSlug || busy}
          onClick={() => void verify()}>Verify badge</button>
        <button type="button" className="button button-small button-secondary" disabled={!validSlug}
          onClick={async () => {
            try { await navigator.clipboard.writeText(snippet); setCopyFeedback('Code copied.'); }
            catch { setCopyFeedback('Select the embed code to copy it manually.'); }
          }}>Copy code</button>
      </div>
      <p className={verified ? 'launch-badge-verified' : 'field-help'} role="status">
        {verified ? 'Badge embed verified.' : feedback} {copyFeedback}
      </p>
    </section>
  );
}
