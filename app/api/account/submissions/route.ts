import crypto from 'node:crypto';
import { z } from 'zod';
import { accountDraftData, normalizeAccountDraftData } from '@/lib/account-drafts';
import { readAccount, verifiedSession } from '@/lib/auth/account';
import { isSameOriginMutation } from '@/lib/auth/navigation';
import { BodyTooLarge, boundedBody } from '@/lib/auth/request-body';
import {
  allocateUniqueSlug,
  canonicalProductUrl,
  slugifyProductName,
  validateProductSlug,
} from '@/lib/products/canonical-url';
import { isMissingModerationSetup } from '@/lib/products/moderation';
import { foundingFreeReview } from '@/lib/products/founding-free-review';
import { createServiceDatabase, createUserDatabase } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 45;

const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const reply = (data: unknown, status = 200): Response => Response.json(data, { status, headers });

const submitSchema = z
  .object({
    draftId: z.uuid().optional(),
    productId: z.uuid().optional(),
    data: accountDraftData.optional(),
    launchFree: z.literal(true).optional(),
    revision: z.number().int().positive().optional(),
  })
  .strict();

function mimeToExt(mime: string): 'png' | 'jpg' | 'webp' | 'avif' {
  if (mime === 'image/jpeg') return 'jpg';
  if (mime === 'image/webp') return 'webp';
  if (mime === 'image/avif') return 'avif';
  return 'png';
}

function formatPlatformLabel(platforms: string[] | undefined): string {
  if (!platforms || platforms.length === 0) return 'Web';
  return platforms.join(', ').slice(0, 80) || 'Web';
}

function mapUniqueConflict(error: { message?: string; details?: string } | null | undefined): {
  error: string;
  message: string;
} {
  const combined = `${error?.message ?? ''} ${error?.details ?? ''}`.toLowerCase();
  if (combined.includes('slug')) {
    return {
      error: 'DUPLICATE_SLUG',
      message: 'That product page address is already taken. Choose another slug in Details.',
    };
  }
  if (combined.includes('source_draft')) {
    return {
      error: 'DRAFT_ALREADY_SUBMITTED',
      message: 'This draft already has an active submission under moderation or approved.',
    };
  }
  return {
    error: 'DUPLICATE_URL',
    message: 'An active submission for this website already exists.',
  };
}

export async function GET(): Promise<Response> {
  const session = await verifiedSession();
  if (!session) return reply({ error: 'SIGN_IN_REQUIRED' }, 401);
  const account = await readAccount(session);
  if (account.state === 'blocked') return reply({ error: 'ACCOUNT_DISABLED' }, 403);
  if (account.state !== 'ready') return reply({ error: 'SIGN_IN_REQUIRED' }, 401);

  const userDb = createUserDatabase(session.getToken);
  const productsRes = await userDb
    .from('products')
    .select(
      'id,slug,name,tagline,description,website_url,canonical_url,source_draft_id,pricing,platform,platforms,technologies,social_links,audience,alternatives,status,completed_test_count,outbound_click_count,published_at,created_at,updated_at',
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
  const [catsRes, commentsRes, assetsRes, eventsRes, bookingRes, activationRes] = await Promise.all([
    userDb.from('product_categories').select('product_id,category_slug').in('product_id', productIds),
    userDb.from('product_launch_comments').select('product_id,comment').in('product_id', productIds),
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
    userDb.from('products').select('id,founding_free_requested,launch_week_start,free_booking_issue').in('id', productIds),
    userDb.from('products').select('id,launch_activation_issue').in('id', productIds),
  ]);

  if ((commentsRes.error || eventsRes.error) && isMissingModerationSetup(commentsRes.error ?? eventsRes.error)) {
    return reply({ error: 'MODERATION_NOT_CONFIGURED' }, 503);
  }

  const assets = assetsRes.data ?? [];
  const bookingByProduct = new Map((bookingRes.data ?? []).map(booking => [booking.id, booking]));
  const activationByProduct = new Map((activationRes.data ?? []).map(activation => [activation.id, activation.launch_activation_issue]));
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

  const launchCommentByProduct = new Map<string, string>();
  for (const row of commentsRes.data ?? []) {
    launchCommentByProduct.set(row.product_id, row.comment ?? '');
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
      platforms: product.platforms ?? [],
      technologies: product.technologies ?? [],
      socialLinks: product.social_links ?? {},
      audience: product.audience ?? '',
      alternatives: product.alternatives ?? '',
      launchComment: launchCommentByProduct.get(product.id) ?? '',
      status: product.status,
      foundingFreeRequested: bookingByProduct.get(product.id)?.founding_free_requested ?? false,
      launchWeekStart: bookingByProduct.get(product.id)?.launch_week_start ?? null,
      freeBookingIssue: bookingByProduct.get(product.id)?.free_booking_issue ?? null,
      launchActivationIssue: activationByProduct.get(product.id) ?? null,
      cancellationAvailable: !activationRes.error && product.status === 'approved'
        && Boolean(bookingByProduct.get(product.id)?.launch_week_start)
        && !activationByProduct.get(product.id)
        && Date.now() < Date.parse(bookingByProduct.get(product.id)!.launch_week_start + 'T00:00:00Z') - 86_400_000,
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
  if (account.state === 'blocked') return reply({ error: 'ACCOUNT_DISABLED' }, 403);
  if (account.state !== 'ready') return reply({ error: 'SIGN_IN_REQUIRED' }, 401);

  let input: z.infer<typeof submitSchema>;
  try {
    input = submitSchema.parse(JSON.parse(await boundedBody(request, 36_000)));
  } catch (error) {
    return error instanceof BodyTooLarge
      ? reply({ error: 'REQUEST_TOO_LARGE' }, 413)
      : reply(
          {
            error: 'INVALID_SUBMISSION',
            message:
              'Check product name (2–60), tagline (5–120), description (20–2000), 1–3 categories, pricing, social links, and public URL.',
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

    const normalized = normalizeAccountDraftData(input.data);
    const existing = await userDb
      .from('products')
      .select('id,maker_id,status,slug')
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

    let nextSlug = existing.data.slug;
    if (normalized.slug) {
      const check = validateProductSlug(normalized.slug);
      if (!check.valid) {
        return reply({ error: 'INVALID_SLUG', message: check.message ?? 'Invalid page address slug.' }, 400);
      }
      if (check.normalized !== existing.data.slug) {
        const slugTaken = await serviceDb
          .from('products')
          .select('id')
          .eq('slug', check.normalized)
          .neq('id', existing.data.id)
          .limit(1)
          .maybeSingle();
        if (slugTaken.error) return reply({ error: 'SUBMISSION_UNAVAILABLE' }, 503);
        if (slugTaken.data) {
          return reply(
            {
              error: 'DUPLICATE_SLUG',
              message: 'That product page address is already taken. Choose another slug in Details.',
            },
            409,
          );
        }
      }
      nextSlug = check.normalized;
    }

    const canonicalUrl = canonicalProductUrl(normalized.website);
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

    const categoriesList = normalized.categories ?? [normalized.category];
    const updated = await serviceDb
      .rpc('resubmit_product_revision', {
        p_product_id: existing.data.id,
        p_maker_id: account.profile.id,
        p_slug: nextSlug,
        p_name: normalized.name,
        p_tagline: normalized.tagline,
        p_description: normalized.description,
        p_website_url: normalized.website,
        p_canonical_url: canonicalUrl,
        p_pricing: normalized.pricing,
        p_platform: formatPlatformLabel(normalized.platforms),
        p_platforms: normalized.platforms ?? [],
        p_technologies: normalized.technologies ?? [],
        p_social_links: normalized.socialLinks ?? {},
        p_audience: normalized.audience ?? '',
        p_alternatives: normalized.alternatives ?? '',
        p_categories: categoriesList,
        p_launch_comment: normalized.launchComment ?? '',
      })
      .maybeSingle();

    if (updated.error) {
      if (updated.error.code === '23505') {
        return reply(mapUniqueConflict(updated.error), 409);
      }
      if (updated.error.code === '23514') {
        return reply(
          { error: 'INVALID_SUBMISSION', message: 'Product fields failed server validation.' },
          400,
        );
      }
      return isMissingModerationSetup(updated.error)
        ? reply({ error: 'MODERATION_NOT_CONFIGURED' }, 503)
        : reply({ error: 'RESUBMIT_FAILED' }, 503);
    }
    if (!updated.data) {
      return reply({ error: 'PRODUCT_LOCKED', message: 'Product status changed; reload and check.' }, 409);
    }

    return reply({ product: updated.data });
  }

  // Submitting from a saved account_drafts record
  const draftRes = await userDb
    .from('account_drafts')
    .select('id,maker_id,data,revision')
    .eq('id', input.draftId!)
    .maybeSingle();

  if (draftRes.error) {
    return isMissingModerationSetup(draftRes.error)
      ? reply({ error: 'MODERATION_NOT_CONFIGURED' }, 503)
      : reply({ error: 'DRAFTS_UNAVAILABLE' }, 503);
  }
  if (!draftRes.data || draftRes.data.maker_id !== account.profile.id) {
    return reply({ error: 'DRAFT_NOT_FOUND' }, 404);
  }

  if (input.launchFree && input.revision !== draftRes.data.revision) {
    return reply({ error: 'DRAFT_REVISION_CHANGED', message: 'The draft changed. Reload it and try again.' }, 409);
  }
  const parsedDraft = accountDraftData.safeParse(draftRes.data.data);
  if (!parsedDraft.success) {
    return reply({ error: 'INVALID_DRAFT', message: 'Complete all required product fields before submitting.' }, 400);
  }
  const draftData = normalizeAccountDraftData(parsedDraft.data);

  if (input.launchFree) {
    const readiness = await serviceDb.from('products').select('launch_week_start').limit(0);
    if (readiness.error) return reply({
      error: 'FREE_LAUNCH_UNAVAILABLE',
      message: 'Free booking is unavailable. Your account draft is saved.',
    }, 503);
  }

  const finalizeFree = (productId: string, assetCount: number, flag: string | null) => serviceDb
    .rpc('finalize_founding_free_launch', {
      p_product_id: productId,
      p_maker_id: account.profile.id,
      p_draft_id: draftRes.data!.id,
      p_revision: draftRes.data!.revision,
      p_expected_asset_count: assetCount,
      p_flag: flag,
    }).single();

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
    if (input.launchFree && ['pending_review', 'approved', 'published'].includes(existingFromDraft.data.status)) {
      const existing = await finalizeFree(existingFromDraft.data.id, 0, null);
      return existing.error
        ? reply({ error: 'FREE_LAUNCH_UNAVAILABLE', message: 'Could not load this launch. Check your dashboard and retry.' }, 503)
        : reply({ product: existing.data });
    }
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

  let slug: string;
  if (draftData.slug) {
    const slugCheck = validateProductSlug(draftData.slug);
    if (!slugCheck.valid) {
      return reply({ error: 'INVALID_SLUG', message: slugCheck.message ?? 'Invalid page address slug.' }, 400);
    }
    const takenSlug = await serviceDb
      .from('products')
      .select('id')
      .eq('slug', slugCheck.normalized)
      .limit(1)
      .maybeSingle();
    if (takenSlug.error) return reply({ error: 'SUBMISSION_UNAVAILABLE' }, 503);
    if (takenSlug.data) {
      return reply(
        {
          error: 'DUPLICATE_SLUG',
          message: 'That product page address is already taken. Choose another slug in Details.',
        },
        409,
      );
    }
    slug = slugCheck.normalized;
  } else {
    const baseSlug = slugifyProductName(draftData.name, draftData.website);
    const similarSlugsRes = await serviceDb.from('products').select('slug').ilike('slug', `${baseSlug}%`).limit(100);
    const taken = new Set((similarSlugsRes.data ?? []).map(r => r.slug));
    slug = allocateUniqueSlug(baseSlug, taken);
  }

  const categoryList = draftData.categories ?? [draftData.category];
  const reviewFlag = input.launchFree ? await foundingFreeReview(draftData) : null;
  const created = await serviceDb
    .rpc('submit_draft_product', {
      p_maker_id: account.profile.id,
      p_source_draft_id: draftRes.data.id,
      p_slug: slug,
      p_name: draftData.name,
      p_tagline: draftData.tagline,
      p_description: draftData.description,
      p_website_url: draftData.website,
      p_canonical_url: canonicalUrl,
      p_pricing: draftData.pricing,
      p_platform: formatPlatformLabel(draftData.platforms),
      p_platforms: draftData.platforms ?? [],
      p_technologies: draftData.technologies ?? [],
      p_social_links: draftData.socialLinks ?? {},
      p_audience: draftData.audience ?? '',
      p_alternatives: draftData.alternatives ?? '',
      p_categories: categoryList,
      p_launch_comment: draftData.launchComment ?? '',
    })
    .single();

  if (created.error || !created.data) {
    if (created.error?.code === '23505') {
      return reply(mapUniqueConflict(created.error), 409);
    }
    if (created.error?.code === 'P0002') {
      return reply({ error: 'DRAFT_NOT_FOUND' }, 404);
    }
    if (created.error?.code === '23514') {
      return reply(
        { error: 'INVALID_SUBMISSION', message: 'Product fields failed server validation.' },
        400,
      );
    }
    return isMissingModerationSetup(created.error)
      ? reply({ error: 'MODERATION_NOT_CONFIGURED' }, 503)
      : reply({ error: 'SUBMIT_FAILED' }, 503);
  }

  const draftAssetsRes = await userDb
    .from('draft_assets')
    .select('id,kind,object_path,mime_type,byte_size,alt_text')
    .eq('draft_id', draftRes.data.id)
    .order('created_at', { ascending: true });

  const rollbackCreatedSubmission = async (paths: string[]): Promise<void> => {
    try {
      const removed = await serviceDb.from('products').delete()
        .eq('id', created.data!.id).eq('status', 'draft').select('id').maybeSingle();
      if (removed.data && paths.length > 0) {
        await serviceDb.storage.from('product-assets').remove(paths);
      }
    } catch {
      // Best-effort cleanup of incomplete product submission.
    }
  };

  if (draftAssetsRes.error) {
    await rollbackCreatedSubmission([]);
    return reply(
      {
        error: 'ASSET_TRANSFER_FAILED',
        message: 'Could not load draft images for submission. Your draft and images are intact; please retry.',
      },
      503,
    );
  }

  const draftAssets = draftAssetsRes.data ?? [];
  const transferredPaths: string[] = [];
  try {
    for (let index = 0; index < draftAssets.length; index += 1) {
      const draftAsset = draftAssets[index];
      const downloaded = await serviceDb.storage.from('draft-assets').download(draftAsset.object_path);
      if (downloaded.error || !downloaded.data) {
        throw new Error('ASSET_DOWNLOAD_FAILED');
      }
      const bytes = new Uint8Array(await downloaded.data.arrayBuffer());
      const ext = mimeToExt(draftAsset.mime_type);
      const targetPath = `${created.data.id}/${crypto.randomUUID()}.${ext}`;
      const uploaded = await serviceDb.storage.from('product-assets').upload(targetPath, bytes, {
        contentType: draftAsset.mime_type,
        upsert: false,
      });
      if (uploaded.error) {
        throw new Error('ASSET_UPLOAD_FAILED');
      }
      transferredPaths.push(targetPath);
      const assetInsert = await serviceDb.from('product_assets').insert({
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
      if (assetInsert.error) {
        throw new Error('ASSET_RECORD_FAILED');
      }
    }
  } catch {
    await rollbackCreatedSubmission(transferredPaths);
    return reply(
      {
        error: 'ASSET_TRANSFER_FAILED',
        message:
          'Could not copy uploaded logo or screenshots into moderation review. Your draft and images are intact; please retry submitting.',
      },
      503,
    );
  }

  const finalized = input.launchFree
    ? await finalizeFree(created.data.id, draftAssets.length, reviewFlag ??
      (draftAssets.length ? 'Maker-uploaded images need review before this listing can be approved.' : null))
    : await serviceDb
    .rpc('finalize_draft_product_submission', {
      p_product_id: created.data.id,
      p_maker_id: account.profile.id,
      p_expected_asset_count: draftAssets.length,
    })
    .single();

  if (finalized.error || !finalized.data) {
    await rollbackCreatedSubmission(transferredPaths);
    if (finalized.error?.code === '40001') {
      return reply({ error: 'DRAFT_REVISION_CHANGED', message: 'The draft changed while submitting. Reload it and try again.' }, 409);
    }
    if (input.launchFree && finalized.error?.message === 'FOUNDING_LAUNCH_DISABLED') {
      return reply({ error: 'FREE_LAUNCH_UNAVAILABLE', message: 'Founding launch booking is closed. Your account draft is saved.' }, 503);
    }
    return isMissingModerationSetup(finalized.error)
      ? reply({ error: 'MODERATION_NOT_CONFIGURED' }, 503)
      : reply(
          {
            error: 'ASSET_TRANSFER_FAILED',
            message: 'Could not finalize submission after image transfer. Your draft and images are intact; please retry.',
          },
          503,
        );
  }

  return reply({ product: finalized.data }, 201);
}
