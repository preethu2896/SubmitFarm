import crypto from 'node:crypto';
import { z } from 'zod';
import { accountDraftData } from '@/lib/account-drafts';
import { readAccount, verifiedSession } from '@/lib/auth/account';
import { isSameOriginMutation } from '@/lib/auth/navigation';
import { BodyTooLarge, boundedBody } from '@/lib/auth/request-body';
import {
  allocateUniqueSlug,
  canonicalProductUrl,
  slugifyProductName,
} from '@/lib/products/canonical-url';
import { isMissingModerationSetup } from '@/lib/products/moderation';
import { createServiceDatabase, createUserDatabase } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const reply = (data: unknown, status = 200): Response => Response.json(data, { status, headers });

const submitSchema = z
  .object({
    draftId: z.uuid().optional(),
    productId: z.uuid().optional(),
    data: accountDraftData.optional(),
  })
  .strict();

function mimeToExt(mime: string): 'png' | 'jpg' | 'webp' | 'avif' {
  if (mime === 'image/jpeg') return 'jpg';
  if (mime === 'image/webp') return 'webp';
  if (mime === 'image/avif') return 'avif';
  return 'png';
}

export async function GET(): Promise<Response> {
  const session = await verifiedSession();
  if (!session) return reply({ error: 'SIGN_IN_REQUIRED' }, 401);
  const account = await readAccount(session);
  if (account.state !== 'ready') return reply({ error: 'SIGN_IN_REQUIRED' }, 401);

  const userDb = createUserDatabase(session.getToken);
  const productsRes = await userDb
    .from('products')
    .select(
      'id,slug,name,tagline,description,website_url,canonical_url,source_draft_id,pricing,platform,status,completed_test_count,outbound_click_count,published_at,created_at,updated_at',
    )
    .eq('maker_id', account.profile.id)
    .order('created_at', { ascending: false })
    .limit(50);

  if (productsRes.error) {
    return isMissingModerationSetup(productsRes.error)
      ? reply({ error: 'MODERATION_NOT_CONFIGURED' }, 503)
      : reply({ error: 'SUBMISSIONS_UNAVAILABLE' }, 503);
  }

  const products = productsRes.data ?? [];
  if (products.length === 0) return reply({ submissions: [] });

  const productIds = products.map(p => p.id);
  const [catsRes, assetsRes, eventsRes] = await Promise.all([
    userDb.from('product_categories').select('product_id,category_slug').in('product_id', productIds),
    userDb
      .from('product_assets')
      .select('id,product_id,kind,object_path,mime_type,byte_size,alt_text,sort_order,status,created_at')
      .in('product_id', productIds)
      .order('sort_order', { ascending: true }),
    userDb
      .from('moderation_events')
      .select('id,product_id,action,from_status,to_status,maker_note,created_at')
      .in('product_id', productIds)
      .order('created_at', { ascending: false }),
  ]);

  if (eventsRes.error && isMissingModerationSetup(eventsRes.error)) {
    return reply({ error: 'MODERATION_NOT_CONFIGURED' }, 503);
  }

  const assets = assetsRes.data ?? [];
  const signedMap = new Map<string, string>();
  if (assets.length > 0) {
    try {
      const signed = await createServiceDatabase()
        .storage.from('product-assets')
        .createSignedUrls(
          assets.map(a => a.object_path),
          300,
        );
      if (!signed.error && signed.data) {
        for (const item of signed.data) {
          if (item.path && item.signedUrl) signedMap.set(item.path, item.signedUrl);
        }
      }
    } catch {
      // Return asset records even if signed URL generation is unavailable.
    }
  }

  const categoryByProduct = new Map<string, string[]>();
  for (const row of catsRes.data ?? []) {
    const list = categoryByProduct.get(row.product_id) ?? [];
    list.push(row.category_slug);
    categoryByProduct.set(row.product_id, list);
  }

  const eventsByProduct = new Map<string, typeof eventsRes.data>();
  for (const ev of eventsRes.data ?? []) {
    const list = eventsByProduct.get(ev.product_id) ?? [];
    list.push(ev);
    eventsByProduct.set(ev.product_id, list);
  }

  return reply({
    submissions: products.map(product => ({
      id: product.id,
      slug: product.slug,
      name: product.name,
      tagline: product.tagline,
      description: product.description,
      websiteUrl: product.website_url,
      canonicalUrl: product.canonical_url,
      sourceDraftId: product.source_draft_id,
      pricing: product.pricing,
      platform: product.platform,
      status: product.status,
      completedTestCount: product.completed_test_count,
      outboundClickCount: product.outbound_click_count,
      publishedAt: product.published_at,
      createdAt: product.created_at,
      updatedAt: product.updated_at,
      categories: categoryByProduct.get(product.id) ?? [],
      assets: assets
        .filter(a => a.product_id === product.id)
        .map(a => ({
          id: a.id,
          kind: a.kind,
          mimeType: a.mime_type,
          byteSize: a.byte_size,
          altText: a.alt_text,
          status: a.status,
          signedUrl: signedMap.get(a.object_path) ?? null,
        })),
      events: (eventsByProduct.get(product.id) ?? []).map(ev => ({
        id: ev.id,
        action: ev.action,
        fromStatus: ev.from_status,
        toStatus: ev.to_status,
        makerNote: ev.maker_note,
        createdAt: ev.created_at,
      })),
    })),
  });
}

export async function POST(request: Request): Promise<Response> {
  if (!isSameOriginMutation(request)) return reply({ error: 'ORIGIN_REJECTED' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return reply({ error: 'JSON_REQUIRED' }, 415);
  }

  const session = await verifiedSession();
  if (!session) return reply({ error: 'SIGN_IN_REQUIRED' }, 401);
  const account = await readAccount(session);
  if (account.state !== 'ready') return reply({ error: 'SIGN_IN_REQUIRED' }, 401);

  let input: z.infer<typeof submitSchema>;
  try {
    input = submitSchema.parse(JSON.parse(await boundedBody(request, 12_000)));
  } catch (error) {
    return error instanceof BodyTooLarge
      ? reply({ error: 'REQUEST_TOO_LARGE' }, 413)
      : reply(
          {
            error: 'INVALID_SUBMISSION',
            message: 'Check product name (2–60), tagline (5–120), description (20–2000), category, pricing, and public URL.',
          },
          400,
        );
  }

  if (Boolean(input.draftId) === Boolean(input.productId)) {
    return reply({ error: 'INVALID_SUBMISSION', message: 'Provide either draftId or productId.' }, 400);
  }

  const userDb = createUserDatabase(session.getToken);
  const serviceDb = createServiceDatabase();

  if (input.productId) {
    if (!input.data) {
      return reply({ error: 'INVALID_SUBMISSION', message: 'Updated product details are required.' }, 400);
    }

    const existing = await userDb
      .from('products')
      .select('id,maker_id,status')
      .eq('id', input.productId)
      .eq('maker_id', account.profile.id)
      .maybeSingle();

    if (existing.error) {
      return isMissingModerationSetup(existing.error)
        ? reply({ error: 'MODERATION_NOT_CONFIGURED' }, 503)
        : reply({ error: 'SUBMISSION_UNAVAILABLE' }, 503);
    }
    if (!existing.data) return reply({ error: 'PRODUCT_NOT_FOUND' }, 404);
    if (existing.data.status !== 'draft' && existing.data.status !== 'rejected') {
      return reply(
        { error: 'PRODUCT_LOCKED', message: 'Only draft or rejected products can be edited and resubmitted.' },
        409,
      );
    }

    const canonicalUrl = canonicalProductUrl(input.data.website);
    const conflict = await serviceDb
      .from('products')
      .select('id,name,canonical_url')
      .eq('canonical_url', canonicalUrl)
      .eq('is_sample', false)
      .in('status', ['pending_review', 'approved', 'published'])
      .neq('id', existing.data.id)
      .limit(1)
      .maybeSingle();

    if (conflict.error) {
      return isMissingModerationSetup(conflict.error)
        ? reply({ error: 'MODERATION_NOT_CONFIGURED' }, 503)
        : reply({ error: 'SUBMISSION_UNAVAILABLE' }, 503);
    }
    if (conflict.data) {
      return reply(
        {
          error: 'DUPLICATE_URL',
          message: 'An active submission for this website already exists.',
          existingProduct: {
            id: conflict.data.id,
            name: conflict.data.name,
            canonicalUrl: conflict.data.canonical_url,
          },
        },
        409,
      );
    }

    const updated = await serviceDb
      .from('products')
      .update({
        name: input.data.name,
        tagline: input.data.tagline,
        description: input.data.description,
        website_url: input.data.website,
        canonical_url: canonicalUrl,
        pricing: input.data.pricing,
        status: 'pending_review',
      })
      .eq('id', existing.data.id)
      .eq('maker_id', account.profile.id)
      .in('status', ['draft', 'rejected'])
      .select('id,slug,name,status,canonical_url')
      .maybeSingle();

    if (updated.error) {
      if (updated.error.code === '23505') {
        return reply({ error: 'DUPLICATE_URL', message: 'An active submission for this website already exists.' }, 409);
      }
      return reply({ error: 'RESUBMIT_FAILED' }, 503);
    }
    if (!updated.data) {
      return reply({ error: 'PRODUCT_LOCKED', message: 'Product status changed; reload and check.' }, 409);
    }

    const delCat = await serviceDb.from('product_categories').delete().eq('product_id', updated.data.id);
    if (delCat.error) return reply({ error: 'RESUBMIT_FAILED' }, 503);
    const insCat = await serviceDb
      .from('product_categories')
      .insert({ product_id: updated.data.id, category_slug: input.data.category });
    if (insCat.error) return reply({ error: 'RESUBMIT_FAILED' }, 503);

    await serviceDb.from('moderation_events').insert({
      product_id: updated.data.id,
      actor_id: account.profile.id,
      action: 'submitted',
      from_status: existing.data.status,
      to_status: 'pending_review',
      maker_note: '',
    });

    return reply({ product: updated.data });
  }

  // Submitting from a saved account_drafts record
  const draftRes = await userDb
    .from('account_drafts')
    .select('id,maker_id,data')
    .eq('id', input.draftId!)
    .maybeSingle();

  if (draftRes.error) {
    return isMissingModerationSetup(draftRes.error)
      ? reply({ error: 'MODERATION_NOT_CONFIGURED' }, 503)
      : reply({ error: 'DRAFTS_UNAVAILABLE' }, 503);
  }
  if (!draftRes.data) return reply({ error: 'DRAFT_NOT_FOUND' }, 404);

  const parsedDraft = accountDraftData.safeParse(draftRes.data.data);
  if (!parsedDraft.success) {
    return reply({ error: 'INVALID_DRAFT', message: 'Complete all required product fields before submitting.' }, 400);
  }
  const draftData = parsedDraft.data;

  const existingFromDraft = await serviceDb
    .from('products')
    .select('id,status')
    .eq('source_draft_id', draftRes.data.id)
    .in('status', ['draft', 'pending_review', 'approved', 'published', 'rejected'])
    .limit(1)
    .maybeSingle();

  if (existingFromDraft.error) {
    return isMissingModerationSetup(existingFromDraft.error)
      ? reply({ error: 'MODERATION_NOT_CONFIGURED' }, 503)
      : reply({ error: 'SUBMISSION_UNAVAILABLE' }, 503);
  }
  if (existingFromDraft.data) {
    return reply(
      {
        error:
          existingFromDraft.data.status === 'rejected' || existingFromDraft.data.status === 'draft'
            ? 'DRAFT_HAS_EXISTING_SUBMISSION'
            : 'DRAFT_ALREADY_SUBMITTED',
        message:
          existingFromDraft.data.status === 'rejected' || existingFromDraft.data.status === 'draft'
            ? 'This draft already has a submission below. Use Edit & resubmit on that submission.'
            : 'This draft already has an active submission under moderation or approved.',
      },
      409,
    );
  }

  const canonicalUrl = canonicalProductUrl(draftData.website);
  const duplicate = await serviceDb
    .from('products')
    .select('id,name,canonical_url')
    .eq('canonical_url', canonicalUrl)
    .eq('is_sample', false)
    .in('status', ['pending_review', 'approved', 'published'])
    .limit(1)
    .maybeSingle();

  if (duplicate.error) {
    return isMissingModerationSetup(duplicate.error)
      ? reply({ error: 'MODERATION_NOT_CONFIGURED' }, 503)
      : reply({ error: 'SUBMISSION_UNAVAILABLE' }, 503);
  }
  if (duplicate.data) {
    return reply(
      {
        error: 'DUPLICATE_URL',
        message: 'An active submission for this website already exists.',
        existingProduct: {
          id: duplicate.data.id,
          name: duplicate.data.name,
          canonicalUrl: duplicate.data.canonical_url,
        },
      },
      409,
    );
  }

  const baseSlug = slugifyProductName(draftData.name, draftData.website);
  const similarSlugsRes = await serviceDb
    .from('products')
    .select('slug')
    .ilike('slug', `${baseSlug}%`)
    .limit(100);
  const taken = new Set((similarSlugsRes.data ?? []).map(r => r.slug));
  const slug = allocateUniqueSlug(baseSlug, taken);

  const created = await serviceDb
    .from('products')
    .insert({
      maker_id: account.profile.id,
      slug,
      name: draftData.name,
      tagline: draftData.tagline,
      description: draftData.description,
      website_url: draftData.website,
      canonical_url: canonicalUrl,
      source_draft_id: draftRes.data.id,
      pricing: draftData.pricing,
      platform: 'Web',
      status: 'pending_review',
      is_sample: false,
      is_bootstrap: false,
      completed_test_count: 0,
      outbound_click_count: 0,
      published_at: null,
    })
    .select('id,slug,name,status,canonical_url')
    .single();

  if (created.error || !created.data) {
    if (created.error?.code === '23505') {
      return reply({ error: 'DUPLICATE_URL', message: 'An active submission for this website already exists.' }, 409);
    }
    return reply({ error: 'SUBMIT_FAILED' }, 503);
  }

  const categoryRes = await serviceDb
    .from('product_categories')
    .insert({ product_id: created.data.id, category_slug: draftData.category });

  if (categoryRes.error) {
    await serviceDb.from('products').delete().eq('id', created.data.id);
    return reply({ error: 'SUBMIT_FAILED' }, 503);
  }

  const draftAssetsRes = await userDb
    .from('draft_assets')
    .select('id,kind,object_path,mime_type,byte_size,alt_text')
    .eq('draft_id', draftRes.data.id)
    .order('created_at', { ascending: true });

  const draftAssets = draftAssetsRes.data ?? [];
  for (let index = 0; index < draftAssets.length; index += 1) {
    const draftAsset = draftAssets[index];
    try {
      const downloaded = await serviceDb.storage.from('draft-assets').download(draftAsset.object_path);
      if (downloaded.error || !downloaded.data) continue;
      const bytes = new Uint8Array(await downloaded.data.arrayBuffer());
      const ext = mimeToExt(draftAsset.mime_type);
      const targetPath = `${created.data.id}/${crypto.randomUUID()}.${ext}`;
      const uploaded = await serviceDb.storage.from('product-assets').upload(targetPath, bytes, {
        contentType: draftAsset.mime_type,
        upsert: false,
      });
      if (uploaded.error) continue;
      await serviceDb.from('product_assets').insert({
        product_id: created.data.id,
        kind: draftAsset.kind,
        storage_bucket: 'product-assets',
        object_path: targetPath,
        mime_type: draftAsset.mime_type,
        byte_size: draftAsset.byte_size,
        alt_text: draftAsset.alt_text,
        sort_order: index,
        status: 'pending',
      });
    } catch {
      // Non-fatal asset copy guard; moderation can review text or missing images.
    }
  }

  await serviceDb.from('moderation_events').insert({
    product_id: created.data.id,
    actor_id: account.profile.id,
    action: 'submitted',
    from_status: null,
    to_status: 'pending_review',
    maker_note: '',
  });

  return reply({ product: created.data }, 201);
}
