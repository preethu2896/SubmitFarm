import type { Metadata } from 'next';
import Link from 'next/link';
import { ModerationConsole } from '@/components/admin/moderation-console';
import { AccountNotice } from '@/components/auth/account-notice';
import { accountForPage } from '@/lib/auth/account';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata(
  'Moderation console',
  'Private staff moderation console for SubmitFarm.',
  '/admin',
  true,
);

export default async function AdminPage(): Promise<React.JSX.Element> {
  const account = await accountForPage('/admin');
  if (account.state !== 'ready') {
    return (
      <div className="wrap page-section">
        <AccountNotice blocked={account.state === 'blocked'} />
      </div>
    );
  }

  if (!account.isAdmin) {
    return (
      <div className="wrap page-section">
        <header className="page-heading">
          <span className="page-context">Restricted workspace</span>
          <h1>Staff access required.</h1>
          <p>This area is limited to server-verified SubmitFarm moderators.</p>
        </header>
        <Link href="/dashboard" className="button button-secondary">
          Return to your dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="wrap page-section">
      <header className="page-heading">
        <span className="page-context">Moderation &amp; trust</span>
        <h1>Review submissions.</h1>
        <p>
          Approve, reject with maker feedback, inspect uploaded assets, prevent duplicate canonical URLs, and resolve
          ownership reports.
        </p>
      </header>
      <ModerationConsole />
    </div>
  );
}
