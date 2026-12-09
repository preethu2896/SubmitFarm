import { Globe } from 'lucide-react';
import type { PlatformOption } from '@/lib/drafts';

export function PlatformIcon({ platform }: { platform: PlatformOption }): React.JSX.Element {
  switch (platform) {
    case 'Web':
      return <Globe size={14} aria-hidden="true" />;
    case 'iOS':
    case 'Mac':
      return (
        <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
          <path d="M11.6 8.5c0-1.6 1.3-2.4 1.4-2.5-.8-1.1-2-1.3-2.4-1.3-1-.1-2 .6-2.5.6-.5 0-1.3-.6-2.1-.6-1.1 0-2.1.6-2.6 1.6-1.1 2-.3 4.9.8 6.5.5.8 1.2 1.7 2 1.6.8 0 1.1-.5 2.1-.5s1.2.5 2.1.5c.9 0 1.4-.8 2-1.6.6-.9.9-1.8.9-1.8 0-.1-1.7-.7-1.7-2.5Zm-1.7-4.8c.4-.5.7-1.3.7-2.1-.6 0-1.4.4-1.9 1-.4.5-.7 1.3-.6 2 .7.1 1.4-.3 1.8-.9Z" />
        </svg>
      );
    case 'Android':
      return (
        <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
          <path d="M11.1 4.2 12.1 2.4a.35.35 0 1 0-.6-.35l-1 1.8a5.4 5.4 0 0 0-5 0l-1-1.8a.35.35 0 1 0-.6.35L4.9 4.2A4.8 4.8 0 0 0 2.5 8.2h11a4.8 4.8 0 0 0-2.4-4ZM5.7 6.8a.6.6 0 1 1 0-1.2.6.6 0 0 1 0 1.2Zm4.6 0a.6.6 0 1 1 0-1.2.6.6 0 0 1 0 1.2ZM3.4 9v3.6c0 .5.4.9.9.9h.6v1.4a.8.8 0 0 0 1.6 0V13.5h3v1.4a.8.8 0 0 0 1.6 0V13.5h.6c.5 0 .9-.4.9-.9V9H3.4Zm-1.3.2a.8.8 0 0 0-.8.8v2.6a.8.8 0 0 0 1.6 0V10a.8.8 0 0 0-.8-.8Zm11.8 0a.8.8 0 0 0-.8.8v2.6a.8.8 0 0 0 1.6 0V10a.8.8 0 0 0-.8-.8Z" />
        </svg>
      );
    case 'Windows':
      return (
        <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor" aria-hidden="true">
          <path d="M1.5 2.6 7.4 1.8v5.6H1.5V2.6Zm6.7-.9L14.5.8v6.6H8.2V1.7ZM1.5 8.4h5.9V14l-5.9-.8V8.4Zm6.7 0h6.3v6.6l-6.3-.9V8.4Z" />
        </svg>
      );
    case 'Linux':
      return (
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 2c-1.7 0-2.8 1.3-2.8 3.2 0 .9-.8 2.2-1.5 3.6-.5 1 .1 2.5 1.4 3 .5.2 1.2.4 2.9.4s2.4-.2 2.9-.4c1.3-.5 1.9-2 1.4-3-.7-1.4-1.5-2.7-1.5-3.6C10.8 3.3 9.7 2 8 2Z" />
          <path d="M6.8 5.2h.01M9.2 5.2h.01" strokeWidth="1.7" />
          <path d="M6.7 6.8c.8.5 1.8.5 2.6 0" />
          <path d="M4.2 13.6h2.2M9.6 13.6h2.2" />
        </svg>
      );
    case 'Chrome extension':
      return (
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true">
          <circle cx="8" cy="8" r="6" />
          <circle cx="8" cy="8" r="2.3" />
          <path d="M8 5.7h5.5M6 9.1 3.3 4.4M10 9.1 7.2 13.8" strokeLinecap="round" />
        </svg>
      );
    case 'API':
      return (
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5.5 3.5c-1 0-1.5.5-1.5 1.5v1.6c0 .8-.5 1.2-1.2 1.4.7.2 1.2.6 1.2 1.4V11c0 1 .5 1.5 1.5 1.5M10.5 3.5c1 0 1.5.5 1.5 1.5v1.6c0 .8.5 1.2 1.2 1.4-.7.2-1.2.6-1.2 1.4V11c0 1-.5 1.5-1.5 1.5" />
        </svg>
      );
    case 'CLI':
      return (
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="1.8" y="2.8" width="12.4" height="10.4" rx="2.2" />
          <path d="m4.8 6.4 2 1.6-2 1.6M8.2 9.6h3" />
        </svg>
      );
  }
}
