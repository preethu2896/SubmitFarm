import type { Metadata } from 'next';
import { z } from 'zod';
import { ProductDraftForm } from '@/components/product-draft-form';
import { accountDraftData, normalizeAccountDraftData, type AccountDraft } from '@/lib/account-drafts';
import { readAccount, verifiedSession } from '@/lib/auth/account';
import { pageMetadata } from '@/lib/site';
import { createUserDatabase } from '@/lib/supabase/server';
import { resolveTechnologyIcons, searchTechnologies, type TechBrandIcon } from '@/lib/technologies';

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
        existingDrafts = (result.data ?? []).flatMap(row => {
          const parsed = accountDraftData.safeParse(row.data);
          return parsed.success
            ? [{ id: row.id, data: normalizeAccountDraftData(parsed.data), revision: row.revision, updated_at: row.updated_at }]
            : [];
        });
        const requestedDraftId = uuidSchema.safeParse(draft);
        if (requestedDraftId.success) {
          initialDraft = existingDrafts.find(item => item.id === requestedDraftId.data);
        }
      }
    } catch {
      draftsLoadError = true;
    }
  }

  const popularTechCatalog = searchTechnologies('', 40);
  const initialDraftTechs = initialDraft?.data.technologies ?? [];
  const initialResolvedMap = initialDraftTechs.length > 0 ? resolveTechnologyIcons(initialDraftTechs) : {};
  const initialTechCatalog: TechBrandIcon[] = [...popularTechCatalog];
  const seenSlugs = new Set(popularTechCatalog.map(item => item.slug));
  for (const icon of Object.values(initialResolvedMap)) {
    if (!seenSlugs.has(icon.slug)) {
      seenSlugs.add(icon.slug);
      initialTechCatalog.push(icon);
    }
  }

  return (
    <div className="wrap page-section submit-page-shell">
      <ProductDraftForm
        key={accountReady ? account.profile.id : 'guest'}
        account={accountReady}
        accountScope={accountReady ? account.profile.id : undefined}
        initialWebsite={typeof url === 'string' && url.length <= 2048 ? url : ''}
        initialDraft={initialDraft}
        existingDrafts={existingDrafts}
        draftsLoadError={draftsLoadError}
        initialTechIcons={initialTechCatalog}
      />
    </div>
  );
}
