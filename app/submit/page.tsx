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

  let initialDraft: AccountDraft | undefined;
  let draftLoadError = false;
  const requestedDraftId = uuidSchema.safeParse(draft);

  if (accountReady && session && requestedDraftId.success) {
    try {
      const userDb = createUserDatabase(session.getToken);
      const result = await userDb
        .from('account_drafts')
        .select('id,data,revision,updated_at')
        .eq('id', requestedDraftId.data)
        .eq('maker_id', account.profile.id)
        .maybeSingle();
      const parsed = accountDraftData.safeParse(result.data?.data);
      if (!result.error && result.data && parsed.success) {
        initialDraft = { ...result.data, data: normalizeAccountDraftData(parsed.data) };
      } else {
        draftLoadError = true;
      }
    } catch {
      draftLoadError = true;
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
        draftLoadError={draftLoadError}
        initialTechIcons={initialTechCatalog}
      />
    </div>
  );
}
