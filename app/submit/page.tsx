import type { Metadata } from 'next';
import { z } from 'zod';
import { ProductDraftForm } from '@/components/product-draft-form';
import { accountDraftData, type AccountDraft } from '@/lib/account-drafts';
import { readAccount, verifiedSession } from '@/lib/auth/account';
import { pageMetadata } from '@/lib/site';
import { createUserDatabase } from '@/lib/supabase/server';

export const metadata: Metadata = pageMetadata(
  'Prepare your product listing',
  'Enter your product URL, review extracted details, and prepare a private draft.',
  '/submit',
  true,
);

export const dynamic = 'force-dynamic';

const uuidSchema = z.uuid();

export default async function SubmitPage({
  searchParams,
}: {
  searchParams: Promise<{ url?: string; draft?: string }>;
}): Promise<React.JSX.Element> {
  const { url, draft } = await searchParams;
  const session = await verifiedSession();
  const account = session ? await readAccount(session) : null;
  const accountReady = account?.state === 'ready';

  let existingDrafts: AccountDraft[] = [];
  let initialDraft: AccountDraft | undefined;
  let draftsLoadError = false;

  if (accountReady && session) {
    try {
      const userDb = createUserDatabase(session.getToken);
      const result = await userDb
        .from('account_drafts')
        .select('id,data,revision,updated_at')
        .order('updated_at', { ascending: false })
        .limit(25);

      if (result.error) {
        draftsLoadError = true;
      } else {
        existingDrafts = (result.data ?? []).filter(
          (row): row is AccountDraft => accountDraftData.safeParse(row.data).success,
        );
        const requestedDraftId = uuidSchema.safeParse(draft);
        if (requestedDraftId.success) {
          initialDraft = existingDrafts.find(item => item.id === requestedDraftId.data);
        }
      }
    } catch {
      draftsLoadError = true;
    }
  }

  return (
    <div className="wrap page-section">
      <header className="page-heading">
        <span className="page-context">Prepare your launch</span>
        <h1>
          Your product deserves
          <br />a clear introduction.
        </h1>
        <p>Start with your website URL, refine the details in four short steps, and save privately when ready.</p>
      </header>
      <ProductDraftForm
        account={accountReady}
        initialWebsite={typeof url === 'string' && url.length <= 2048 ? url : ''}
        initialDraft={initialDraft}
        existingDrafts={existingDrafts}
        draftsLoadError={draftsLoadError}
      />
    </div>
  );
}
