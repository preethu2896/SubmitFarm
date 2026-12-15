import { readAccount, verifiedSession } from '@/lib/auth/account';
import { isSameOriginMutation } from '@/lib/auth/navigation';
import { BodyTooLarge, boundedBody } from '@/lib/auth/request-body';
import { campaignDataFromImport, campaignProductData, campaignProductSave } from '@/lib/directories/campaign-products';
import { createUserDatabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const reply = (data: unknown, status = 200) => Response.json(data, { status, headers });
const savedColumns = 'id,source_product_id,package_id,data,revision';

async function access() {
  const session = await verifiedSession();
  if (!session) return { error: reply({ error: 'SIGN_IN_REQUIRED' }, 401) };
  const account = await readAccount(session);
  if (account.state === 'unavailable') return { error: reply({ error: 'ACCOUNT_UNAVAILABLE' }, 503) };
  if (account.state !== 'ready') return { error: reply({ error: 'ACCOUNT_REQUIRED' }, 403) };
  return { db: createUserDatabase(session.getToken), makerId: account.profile.id };
}

export async function GET(): Promise<Response> {
  const context = await access();
  if (context.error) return context.error;
  const { db, makerId } = context;
  const [owned, saved] = await Promise.all([
    db.from('products').select('id,website_url,name,tagline,description,pricing,audience')
      .eq('maker_id', makerId).eq('is_sample', false).order('name').order('id').limit(100),
    db.from('directory_campaign_products').select(savedColumns)
      .eq('maker_id', makerId).order('updated_at', { ascending: false }).order('id').limit(100),
  ]);
  if (owned.error && saved.error) return reply({ error: 'PRODUCTS_UNAVAILABLE' }, 503);
  const ownedProducts = owned.data?.map(product => ({
    id: product.id,
    data: campaignDataFromImport(product.website_url, {
      title: product.name, tagline: product.tagline, description: product.description,
      pricing: product.pricing, audience: product.audience,
    }),
  })) ?? null;
  const savedProducts = saved.data?.flatMap(row => {
    const data = campaignProductData.safeParse(row.data);
    return data.success ? [{ ...row, data: data.data }] : [];
  }) ?? null;
  return reply({ ownedProducts, savedProducts });
}

export async function POST(request: Request): Promise<Response> {
  if (!isSameOriginMutation(request)) return reply({ error: 'ORIGIN_REJECTED' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply({ error: 'JSON_REQUIRED' }, 415);
  const context = await access();
  if (context.error) return context.error;
  const { db, makerId } = context;

  let input;
  try {
    input = campaignProductSave.parse(JSON.parse(await boundedBody(request, 36000)));
  } catch (error) {
    if (error instanceof BodyTooLarge) return reply({ error: 'REQUEST_TOO_LARGE' }, 413);
    return reply({ error: 'INVALID_PRODUCT' }, 400);
  }

  const values = { data: input.data, package_id: input.packageId };
  if (input.action === 'update') {
    const updated = await db.from('directory_campaign_products').update(values)
      .eq('maker_id', makerId).eq('id', input.id).eq('revision', input.revision).select(savedColumns).maybeSingle();
    if (updated.error) return reply({ error: 'SAVE_UNAVAILABLE' }, 503);
    return updated.data ? reply({ product: updated.data }) : reply({ error: 'CHANGED_OR_UNAVAILABLE' }, 409);
  }

  if (input.sourceId) {
    const source = await db.from('products').select('id')
      .eq('id', input.sourceId).eq('maker_id', makerId).eq('is_sample', false).maybeSingle();
    if (source.error) return reply({ error: 'SAVE_UNAVAILABLE' }, 503);
    if (!source.data) return reply({ error: 'SOURCE_UNAVAILABLE' }, 404);
  }

  const inserted = await db.from('directory_campaign_products')
    .insert({ ...values, id: input.id, source_product_id: input.sourceId }).select(savedColumns).single();
  if (!inserted.error) return reply({ product: inserted.data }, 201);
  if (inserted.error.code !== '23505') return reply({ error: 'SAVE_UNAVAILABLE' }, 503);

  // A retry after a lost response can recover the same write, without overwriting edits.
  const existing = await db.from('directory_campaign_products').select(savedColumns)
    .eq('maker_id', makerId).eq('id', input.id).maybeSingle();
  if (existing.error) return reply({ error: 'SAVE_UNAVAILABLE' }, 503);
  const row = existing.data;
  const keys = Object.keys(input.data) as (keyof typeof input.data)[];
  if (row?.package_id === input.packageId && row.source_product_id === input.sourceId &&
      keys.every(key => row.data[key] === input.data[key])) {
    return reply({ product: row });
  }
  return reply({ error: 'CHANGED_OR_UNAVAILABLE' }, 409);
}
