import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { ClerkProvider } from '@clerk/nextjs';
import { authConfiguration } from '@/lib/auth/config';
import { SiteFooter, SiteHeader } from '@/components/site-shell';
import { StructuredData } from '@/components/structured-data';
import { absoluteUrl, allowIndexing } from '@/lib/site';
import './theme.css';

const instrumentSans = localFont({
  src: './fonts/instrument-sans-variable.woff2',
  weight: '400 700',
  variable: '--instrument-sans',
  display: 'swap',
});
const instrumentSerif = localFont({
  src: './fonts/instrument-serif-regular.woff2',
  weight: '400',
  variable: '--instrument-serif',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
});

export const metadata: Metadata = {
  metadataBase: new URL(absoluteUrl()),
  title: { default: 'SubmitFarm — Launch your product. Get useful feedback.', template: '%s | SubmitFarm' },
  description: 'Discover independent products and exchange useful feedback with their makers. A little feedback. A lot of possibility.',
  robots: { index: allowIndexing, follow: true },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>): React.JSX.Element {
  const enabled = authConfiguration() === 'ready';
  const content = <><SiteHeader authEnabled={enabled} /><main id="main">{children}</main><SiteFooter /><StructuredData data={{ '@context': 'https://schema.org', '@type': 'WebSite', '@id': absoluteUrl('/#website'), name: 'SubmitFarm', url: absoluteUrl(), description: 'A product discovery and feedback exchange for independent makers.' }} /></>;
  return (
    <html lang="en" className={`${instrumentSans.variable} ${instrumentSerif.variable}`} data-scroll-behavior="smooth">
      <body>
        {enabled ? (
          <ClerkProvider
            signInUrl="/signin"
            signUpUrl="/signup"
            signInFallbackRedirectUrl="/auth/complete"
            signUpFallbackRedirectUrl="/auth/complete"
            appearance={{ variables: { fontFamily: 'var(--font-body)', fontFamilyButtons: 'var(--font-body)' } }}
          >
            {content}
          </ClerkProvider>
        ) : content}
      </body>
    </html>
  );
}



