import type { Metadata } from 'next';
import { AccountDrafts } from '@/components/account-drafts';
import { DraftDashboard } from '@/components/draft-dashboard';
import { pageMetadata } from '@/lib/site';
import { accountForPage } from '@/lib/auth/account';
import { AccountNotice } from '@/components/auth/account-notice';
export const metadata: Metadata = pageMetadata('Your workspace', 'Your private SubmitFarm workspace and local drafts.', '/dashboard', true);
export default async function DashboardPage(): Promise<React.JSX.Element> {
  const account = await accountForPage('/dashboard');
  if (account.state !== 'ready' && account.state !== 'preview') return <div className="wrap page-section"><AccountNotice blocked={account.state === 'blocked'} /></div>;
  return <div className="wrap page-section"><header className="page-heading"><span className="page-context">A place for your work</span><h1>Your next launch<br />starts here.</h1><p>{account.state === 'ready' ? `Welcome, ${account.profile.display_name}. Your account is connected. Manage your private drafts below.` : 'This is a local draft workspace, not a signed-in account. Only drafts saved in this browser appear here.'}</p></header>{account.state === 'ready' ? <AccountDrafts key={account.profile.id} accountScope={account.profile.id} isAdmin={account.isAdmin} /> : <DraftDashboard />}</div>;
}
