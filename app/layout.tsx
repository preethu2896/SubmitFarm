import type { Metadata } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import { authConfiguration } from '@/lib/auth/config';
import { SiteFooter, SiteHeader } from '@/components/site-shell';
import { StructuredData } from '@/components/structured-data';
import { absoluteUrl, allowIndexing } from '@/lib/site';
import '@fontsource-variable/inter';
import '@fontsource/instrument-serif/400.css';
import './globals.css';
import './redesign.css';
import './scout.css';
import './interface.css';
import './auth.css';
import './theme.css';

export const metadata: Metadata = {
  metadataBase: new URL(absoluteUrl()),
  title: { default: 'SubmitFarm — Launch your product. Get useful feedback.', template: '%s | SubmitFarm' },
  description: 'Discover independent products and exchange useful feedback with their makers. A little feedback. A lot of possibility.',
  robots: { index: allowIndexing, follow: true },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>): React.JSX.Element {
  const enabled = authConfiguration() === 'ready';
  const content = <><SiteHeader authEnabled={enabled} /><main id="main">{children}</main><SiteFooter /><StructuredData data={{ '@context': 'https://schema.org', '@type': 'WebSite', '@id': absoluteUrl('/#website'), name: 'SubmitFarm', url: absoluteUrl(), description: 'A product discovery and feedback exchange for independent makers.' }} /></>;
  return <html lang="en" data-scroll-behavior="smooth"><body>{enabled ? <ClerkProvider signInUrl="/signin" signUpUrl="/signup" signInFallbackRedirectUrl="/auth/complete" signUpFallbackRedirectUrl="/auth/complete">{content}</ClerkProvider> : content}</body></html>;
}



