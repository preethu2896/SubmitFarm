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
  return <div className="wrap page-section"><header className="page-heading"><h1>Your launches</h1><p>{account.state === 'ready' ? 'Manage drafts and track your upcoming launches.' : 'Manage launch drafts saved in this browser.'}</p></header>{account.state === 'ready' ? <AccountDrafts key={account.profile.id} accountScope={account.profile.id} isAdmin={account.isAdmin} /> : <DraftDashboard />}</div>;
}
