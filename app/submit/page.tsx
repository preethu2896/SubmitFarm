import { verifiedSession, readAccount } from '@/lib/auth/account';
import type { Metadata } from 'next';
import { ProductDraftForm } from '@/components/product-draft-form';
import { pageMetadata } from '@/lib/site';
export const metadata: Metadata = pageMetadata('Prepare your product listing', 'Write a clear product description and save a local draft while the SubmitFarm exchange is being built.', '/submit', true);
export default async function SubmitPage({ searchParams }: { searchParams: Promise<{ url?: string }> }): Promise<React.JSX.Element> {
  const { url } = await searchParams;
  const session = await verifiedSession();
  const accountState = session ? (await readAccount(session)).state : 'signed-out';
  const accountReady = accountState === 'ready';
  return <div className="wrap page-section"><header className="page-heading"><span className="page-context">Prepare your launch</span><h1>Your product deserves<br />a clear introduction.</h1><p>Every useful product starts somewhere. Give yours a little space.</p></header><div className="notice-box"><h2>A draft today. A launch soon.</h2><p>{accountReady ? 'Save privately to your account. Saving does not submit or publish your product.' : 'This preview saves your work on this device. Sign in to save account drafts. Nothing is published.'}</p></div><ProductDraftForm account={accountReady} initialWebsite={typeof url === 'string' && url.length <= 2048 ? url : ''} /></div>;
}
