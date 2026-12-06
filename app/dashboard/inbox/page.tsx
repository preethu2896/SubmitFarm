import type { Metadata } from 'next';
import { PracticeInbox } from '@/components/scout/practice-inbox';
import { accountForPage } from '@/lib/auth/account';
import { AccountNotice } from '@/components/auth/account-notice';
export const metadata: Metadata = { title: 'Your inbox', robots: { index: false, follow: false } };
export default async function InboxPage(): Promise<React.JSX.Element> {
  const account = await accountForPage('/dashboard/inbox');
  if (account.state === 'preview') return <div className="scout-workspace"><header className="workspace-heading"><h1>Practice inbox.</h1><p>Local practice notes only. No messages have been sent.</p></header><PracticeInbox /></div>;
  if (account.state !== 'ready') return <div className="wrap page-section"><AccountNotice blocked={account.state === 'blocked'} /></div>;
  return <div className="wrap page-section"><header className="page-heading"><h1>Your inbox.</h1><p>There are no live feedback conversations yet. The feedback exchange is a later build; sample messages are not account activity.</p></header></div>;
}
