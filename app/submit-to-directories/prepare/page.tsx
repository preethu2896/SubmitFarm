import Link from 'next/link';
import { AccountNotice } from '@/components/auth/account-notice';
import { CampaignProductForm } from '@/components/directory/campaign-product-form';
import { accountForPage } from '@/lib/auth/account';
import { campaignProductPath } from '@/lib/directories/campaign-products';
import { directoryOffers } from '@/lib/offers';
import { pageMetadata } from '@/lib/site';

export const metadata = {
  ...pageMetadata('Prepare a directory campaign product', 'Prepare product information in your private SubmitFarm account.',
    '/submit-to-directories/prepare', true),
  alternates: { canonical: '/submit-to-directories/prepare' },
  robots: { index: false, follow: false },
};
export const dynamic = 'force-dynamic';

export default async function PrepareDirectoryProduct({ searchParams }: {
  searchParams: Promise<{ package?: string | string[] }>;
}) {
  const selected = (await searchParams).package;
  const offer = directoryOffers.find(item => item.id === selected);
  if (!offer) return <div className="wrap page-section campaign-preparation">
    <header className="page-heading"><h1>Choose a directory package</h1><p>Choose a package to prepare product information privately.</p></header>
    <Link className="button" href="/submit-to-directories#plans">See the packages</Link>
  </div>;

  const account = await accountForPage(campaignProductPath(offer.id));
  if (account.state !== 'ready') return <div className="wrap page-section">
    <AccountNotice blocked={account.state === 'blocked'} />
  </div>;

  return <div className="wrap page-section campaign-preparation">
    <Link className="quiet-link" href="/submit-to-directories#plans">Back to packages</Link>
    <header className="page-heading">
      <h1>Prepare your product</h1>
      <p>Choose a product you own or import details from a website. Your saved information is private to your account.</p>
    </header>
    <aside className="campaign-preparation-package" aria-label="Selected directory package">
      <div><strong>{offer.name}</strong><p>Up to {offer.count} relevant directory submissions · ${offer.price} one time</p></div>
      <p>Purchasing coming soon</p>
    </aside>
    <CampaignProductForm key={`${account.profile.id}:${offer.id}`} packageId={offer.id} />
  </div>;
}
