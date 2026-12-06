import type { Metadata } from 'next';
import Link from 'next/link';
import { AccountNotice } from '@/components/auth/account-notice';
import { LiveTestDriveWorkspace } from '@/components/test-drive/live-session';
import { accountForPage } from '@/lib/auth/account';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata(
  'Test products',
  'Start a signed 15-second test-drive session for eligible published products.',
  '/test-drive',
  true,
);

export default async function TestDrivePage(): Promise<React.JSX.Element> {
  const account = await accountForPage('/test-drive');
  if (account.state === 'preview') {
    return (
      <div className="wrap page-section">
        <header className="page-heading">
          <span className="page-context">Feedback exchange</span>
          <h1>Test products in preview mode.</h1>
          <p>Live signed sessions require account authentication. Explore a fictional practice flow meanwhile.</p>
        </header>
        <Link href="/test-drive/margin" className="button">
          Try sample practice flow
        </Link>
      </div>
    );
  }
  if (account.state !== 'ready') {
    return (
      <div className="wrap page-section">
        <AccountNotice blocked={account.state === 'blocked'} />
      </div>
    );
  }

  return (
    <div className="wrap page-section">
      <header className="page-heading">
        <span className="page-context">Feedback exchange</span>
        <h1>Test another maker’s product.</h1>
        <p>
          Each launch requires three tests of different makers’ live products. Sessions last 30 minutes and enforce a
          15-second server minimum.
        </p>
      </header>
      <LiveTestDriveWorkspace />
    </div>
  );
}
