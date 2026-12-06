import type { Metadata } from 'next';
import { Interests } from '@/components/scout/interests';
import { accountForPage } from '@/lib/auth/account';
import { AccountNotice } from '@/components/auth/account-notice';
export const metadata: Metadata = { title: 'Your profile', robots: { index: false, follow: false } };
export default async function ProfilePage(): Promise<React.JSX.Element> {
  const account = await accountForPage('/dashboard/profile');
  if (account.state === 'preview') return <div className="scout-workspace"><header className="workspace-heading"><h1>Your local preferences.</h1><p>Practice preferences stay in this browser; no signed-in profile is connected.</p></header><Interests /></div>;
  if (account.state !== 'ready') return <div className="wrap page-section"><AccountNotice blocked={account.state === 'blocked'} /></div>;
  return <div className="wrap page-section"><header className="page-heading"><h1>Your maker profile.</h1><p>Your public name is separate from your private sign-in identity.</p></header><dl className="account-profile"><dt>Display name</dt><dd>{account.profile.display_name}</dd><dt>Handle</dt><dd>{account.profile.handle}</dd><dt>Bio</dt><dd>{account.profile.bio || 'No bio added.'}</dd></dl><p>Profile editing and live product management will be added in the next workspace builds.</p></div>;
}
