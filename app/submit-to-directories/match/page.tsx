import Link from 'next/link';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { AccountNotice } from '@/components/auth/account-notice';
import { CampaignMatchReview } from '@/components/directory/campaign-match-review';
import { accountForPage } from '@/lib/auth/account';
import { campaignMatchPath } from '@/lib/directories/campaign-products';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Directory matches',
  robots: { index: false, follow: false },
};

export default async function MatchDirectories({ searchParams }: {
  searchParams: Promise<{ product?: string | string[] }>;
}) {
  const id = z.uuid().safeParse((await searchParams).product);
  if (!id.success) notFound();
  const account = await accountForPage(campaignMatchPath(id.data));
  if (account.state !== 'ready') return <div className="wrap page-section"><AccountNotice blocked={account.state === 'blocked'} /></div>;

  return <div className="wrap page-section campaign-preparation">
    <Link className="quiet-link" href="/submit-to-directories#plans">Directory packages</Link>
    <header className="page-heading">
      <h1>Find matching directories</h1>
      <p>Choose destinations for your private product and review the batch before approval.</p>
    </header>
    <CampaignMatchReview key={`${account.profile.id}:${id.data}`} productId={id.data} />
  </div>;
}
