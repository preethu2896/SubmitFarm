import type { SocialPlatformKey } from '@/lib/drafts';

export function SocialPlatformIcon({ platform }: { platform: SocialPlatformKey }): React.JSX.Element {
  switch (platform) {
    case 'github':
      return (
        <svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true">
          <path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38l-.01-1.35c-2.23.48-2.7-1.08-2.7-1.08-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.81.06 1.23.83 1.23.83.72 1.23 1.88.88 2.34.67.07-.52.28-.88.51-1.08-1.78-.2-3.65-.89-3.65-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.65 7.65 0 0 1 4 0c1.53-1.03 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.66 3.95.29.25.54.73.54 1.48l-.01 2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0Z" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true">
          <path d="M12.6 1h2.45l-5.36 6.13L16 15h-4.93l-3.86-5.05L2.79 15H.34l5.74-6.56L0 1h5.06l3.49 4.61L12.6 1Zm-.86 12.6h1.36L4.32 2.33H2.86l8.88 11.27Z" />
        </svg>
      );
    case 'threads':
      return (
        <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <circle cx="8" cy="8" r="6.2" />
          <path d="M10.4 8.2c0 1.6-.9 2.6-2.4 2.6-1.3 0-2.2-.8-2.2-1.9 0-1.1.9-1.8 2.2-1.8.8 0 1.4.2 1.9.5" strokeLinecap="round" />
          <path d="M10.4 8.3c.2-2.2-.7-3.4-2.4-3.4-1.1 0-2 .5-2.5 1.3" strokeLinecap="round" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true">
          <rect x="1.8" y="1.8" width="12.4" height="12.4" rx="3.4" />
          <circle cx="8" cy="8" r="2.8" />
          <circle cx="11.7" cy="4.3" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true">
          <path d="M9.4 15V8.6h2.1l.3-2.5H9.4V4.5c0-.7.2-1.2 1.2-1.2h1.3V1.1C11.7 1.1 10.9 1 10 1c-1.9 0-3.2 1.2-3.2 3.3v1.8H4.6v2.5h2.2V15h2.6Z" />
        </svg>
      );
    case 'reddit':
      return (
        <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
          <circle cx="8" cy="9.2" r="5" />
          <circle cx="6.2" cy="8.8" r="0.8" fill="currentColor" stroke="none" />
          <circle cx="9.8" cy="8.8" r="0.8" fill="currentColor" stroke="none" />
          <path d="M6.2 11.2c.6.5 1.2.7 1.8.7s1.2-.2 1.8-.7" strokeLinecap="round" />
          <path d="M8 4.2 9.2 2l2.3.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12.3" cy="2.6" r="1" />
        </svg>
      );
  }
}
