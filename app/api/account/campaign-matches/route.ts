import { z } from 'zod';
import { readAccount, verifiedSession } from '@/lib/auth/account';
import { isSameOriginMutation } from '@/lib/auth/navigation';
import { BodyTooLarge, boundedBody } from '@/lib/auth/request-body';
import { reviewDirectoryBatch } from '@/lib/directories/campaign-batches';
import { campaignMatches, campaignProductIdentity } from '@/lib/directories/campaign-matching';
import { campaignProductData, type CampaignProduct } from '@/lib/directories/campaign-products';
import { checkCurlShipListing } from '@/lib/directories/curlship-listing-check';
import { createServiceDatabase, createUserDatabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers });
const batchColumns = 'id,campaign_product_id,product_revision,snapshot,digest,approved_at,cancelled_at';
const missingSchema = (code: string) => ['42P01', 'PGRST202', 'PGRST205'].includes(code);
const selection = {
  productId: z.uuid(), revision: z.number().int().positive(),
  ids: z.array(z.string().regex(/^[a-z0-9][a-z0-9-]{0,100}$/)).min(1).max(100),
};
const mutation = z.discriminatedUnion('action', [
  z.object({ action: z.literal('review'), ...selection }).strict(),
  z.object({ action: z.literal('approve'), ...selection, id: z.uuid(), digest: z.string().regex(/^[a-f0-9]{64}$/) }).strict(),
  z.object({ action: z.literal('cancel'), id: z.uuid() }).strict(),
]);

async function access() {
  const session = await verifiedSession();
  if (!session) return { error: reply({ error: 'SIGN_IN_REQUIRED' }, 401) };
  const account = await readAccount(session);
  if (account.state === 'unavailable') return { error: reply({ error: 'ACCOUNT_UNAVAILABLE' }, 503) };
  if (account.state !== 'ready') return { error: reply({ error: 'ACCOUNT_REQUIRED' }, 403) };
  return { db: createUserDatabase(session.getToken), makerId: account.profile.id };
}

type Access = { db: ReturnType<typeof createUserDatabase>; makerId: string };

async function loadProduct({ db, makerId }: Access, productId: string) {
  const result = await db.from('directory_campaign_products').select('id,source_product_id,package_id,data,revision')
    .eq('maker_id', makerId).eq('id', productId).maybeSingle();
  if (result.error) return { error: reply({ error: 'PRODUCTS_UNAVAILABLE' }, 503) };
  if (!result.data) return { error: reply({ error: 'PRODUCT_UNAVAILABLE' }, 404) };
  const data = campaignProductData.safeParse(result.data.data);
  if (!data.success) return { error: reply({ error: 'PRODUCT_DETAILS_INVALID' }, 409) };
  let host: string;
  try { host = campaignProductIdentity(data.data.website).host; }
  catch { return { error: reply({ error: 'PRODUCT_DETAILS_INVALID' }, 409) }; }
  return { product: { ...result.data, data: data.data }, host };
}

async function planning({ db, makerId }: Access, product: CampaignProduct, host: string) {
  const [intakes, batches, curlShip] = await Promise.all([
    db.rpc('my_directory_intakes', { p_host: host }),
    db.from('directory_campaign_batches').select(batchColumns).eq('maker_id', makerId)
      .eq('campaign_product_id', product.id).order('approved_at', { ascending: false }).limit(20),
    checkCurlShipListing(product.data.website),
  ]);
  const errors = [intakes.error, batches.error].filter(error => error !== null);
  if (errors.some(error => !missingSchema(error.code))) return { error: reply({ error: 'MATCHES_UNAVAILABLE' }, 503) };
  return { reserved: new Set(intakes.data ?? []), batches: batches.data ?? [], approvalAvailable: !errors.length, curlShip };
}

export async function GET(request: Request): Promise<Response> {
  const context = await access();
  if (context.error) return context.error;
  const id = z.uuid().safeParse(new URL(request.url).searchParams.get('product'));
  if (!id.success) return reply({ error: 'INVALID_PRODUCT' }, 400);
  const loaded = await loadProduct(context, id.data);
  if (loaded.error) return loaded.error;
  const workspace = await planning(context, loaded.product, loaded.host);
  if (workspace.error) return workspace.error;
  return reply({
    product: loaded.product, ...campaignMatches(loaded.product, workspace.reserved, new Date(), workspace.curlShip),
    batches: workspace.batches, approvalAvailable: workspace.approvalAvailable,
  });
}

export async function POST(request: Request): Promise<Response> {
  if (!isSameOriginMutation(request)) return reply({ error: 'ORIGIN_REJECTED' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply({ error: 'JSON_REQUIRED' }, 415);
  const context = await access();
  if (context.error) return context.error;
  let input: z.infer<typeof mutation>;
  try { input = mutation.parse(JSON.parse(await boundedBody(request, 16000))); }
  catch (error) {
    return error instanceof BodyTooLarge ? reply({ error: 'REQUEST_TOO_LARGE' }, 413) : reply({ error: 'INVALID_SELECTION' }, 400);
  }

  try {
    if (input.action === 'cancel') {
      const result = await createServiceDatabase().rpc('cancel_directory_batch', { p_owner: context.makerId, p_id: input.id });
      if (result.error) return reply({ error: missingSchema(result.error.code) ? 'APPROVAL_UNAVAILABLE' : 'CANCEL_FAILED' }, 503);
      return result.data ? reply({ cancelled: true }) : reply({ error: 'BATCH_UNAVAILABLE' }, 404);
    }
    if (input.action === 'approve') {
      const prior = await context.db.from('directory_campaign_batches').select('id,digest,campaign_product_id')
        .eq('maker_id', context.makerId).eq('id', input.id).maybeSingle();
      if (prior.error) return reply({ error: missingSchema(prior.error.code) ? 'APPROVAL_UNAVAILABLE' : 'MATCHES_UNAVAILABLE' }, 503);
      if (prior.data) return prior.data.digest === input.digest && prior.data.campaign_product_id === input.productId
        ? reply({ id: prior.data.id }) : reply({ error: 'BATCH_CONFLICT' }, 409);
    }
    const loaded = await loadProduct(context, input.productId);
    if (loaded.error) return loaded.error;
    if (loaded.product.revision !== input.revision) return reply({ error: 'PRODUCT_CHANGED' }, 409);
    const workspace = await planning(context, loaded.product, loaded.host);
    if (workspace.error) return workspace.error;
    const review = reviewDirectoryBatch(loaded.product, input.ids, workspace.reserved, new Date(), workspace.curlShip);
    if (!review) return reply({ error: 'MATCHES_CHANGED' }, 409);
    if (input.action === 'review') return reply({ review, approvalAvailable: workspace.approvalAvailable });
    if (!workspace.approvalAvailable) return reply({ error: 'APPROVAL_UNAVAILABLE' }, 503);
    if (input.digest !== review.digest) return reply({ error: 'MATCHES_CHANGED' }, 409);

    const result = await createServiceDatabase().rpc('approve_directory_batch', {
      p_owner: context.makerId, p_id: input.id, p_product: input.productId, p_revision: input.revision,
      p_host: loaded.host, p_digest: review.digest, p_snapshot: review.snapshot,
    });
    if (!result.error) return reply({ id: result.data }, 201);
    if (['PRODUCT_CHANGED', 'INTAKE_ALREADY_PLANNED', 'BATCH_CONFLICT'].includes(result.error.message)) {
      return reply({ error: result.error.message }, 409);
    }
    return reply({ error: missingSchema(result.error.code) ? 'APPROVAL_UNAVAILABLE' : 'APPROVAL_FAILED' }, 503);
  } catch {
    return reply({ error: 'WORKSPACE_UNAVAILABLE' }, 503);
  }
}
