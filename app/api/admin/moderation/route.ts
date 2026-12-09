import { z } from 'zod';
import { readAccount, verifiedSession } from '@/lib/auth/account';
import { isSameOriginMutation } from '@/lib/auth/navigation';
import { BodyTooLarge, boundedBody } from '@/lib/auth/request-body';
import { canonicalProductUrl } from '@/lib/products/canonical-url';
import {
  adminModerationCommandSchema,
  isMissingModerationSetup,
  PRODUCT_STATUSES,
  type ProductStatus,
} from '@/lib/products/moderation';
import { createServiceDatabase } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const reply = (data: unknown, status = 200): Response => Response.json(data, { status, headers });

async function requireAdmin(): Promise<
  | { ok: true; profileId: string }
  | { ok: false; response: Response }
> {
  const session = await verifiedSession();
  if (!session) return { ok: false, response: reply({ error: 'SIGN_IN_REQUIRED' }, 401) };
  const account = await readAccount(session);
  if (account.state === 'blocked') return { ok: false, response: reply({ error: 'ACCOUNT_DISABLED' }, 403) };
  if (account.state !== 'ready') return { ok: false, response: reply({ error: 'SIGN_IN_REQUIRED' }, 401) };
  if (!account.isAdmin) return { ok: false, response: reply({ error: 'ADMIN_REQUIRED' }, 403) };
  return { ok: true, profileId: account.profile.id };
}

export async function GET(request: Request): Promise<Response> {
  const admin = await requireAdmin();
  if (!admin.ok) return admin.response;

  const statusParam = new URL(request.url).searchParams.get('status') ?? 'all';
  const serviceDb = createServiceDatabase();

  let productsQuery = serviceDb
    .from('products')
    .select(
      'id,maker_id,slug,name,tagline,description,website_url,canonical_url,pricing,platform,platforms,technologies,social_links,audience,alternatives,features,status,is_sample,created_at,updated_at',
    )
    .eq('is_sample', false)
    .order('created_at', { ascending: false })
    .limit(100);

  if (statusParam !== 'all' && (PRODUCT_STATUSES as readonly string[]).includes(statusParam)) {
    productsQuery = productsQuery.eq('status', statusParam as ProductStatus);
  }

  const [productsRes, reportsRes] = await Promise.all([
    productsQuery,
    serviceDb
      .from('product_reports')
      .select(
        'id,product_id,reporter_id,reason,details,evidence_url,status,resolution_note,resolved_by,resolved_at,created_at',
      )
      .order('created_at', { ascending: false })
      .limit(100),
  ]);

  if (productsRes.error || reportsRes.error) {
    const err = productsRes.error ?? reportsRes.error;
    return isMissingModerationSetup(err)
      ? reply({ error: 'MODERATION_NOT_CONFIGURED' }, 503)
      : reply({ error: 'ADMIN_QUEUE_UNAVAILABLE' }, 503);
  }

  const products = productsRes.data ?? [];
  const reports = reportsRes.data ?? [];
  const productIds = Array.from(new Set([...products.map(p => p.id), ...reports.map(r => r.product_id)]));
  const profileIds = Array.from(
    new Set([
      ...products.map(p => p.maker_id),
      ...reports.map(r => r.reporter_id),
      ...reports.map(r => r.resolved_by).filter((v): v is string => Boolean(v)),
    ]),
  );

  const [catsRes, commentsRes, assetsRes, eventsRes, notesRes, profilesRes] = await Promise.all([
    productIds.length > 0
      ? serviceDb.from('product_categories').select('product_id,category_slug').in('product_id', productIds)
      : Promise.resolve({ data: [], error: null }),
    productIds.length > 0
      ? serviceDb.from('product_launch_comments').select('product_id,comment').in('product_id', productIds)
      : Promise.resolve({ data: [], error: null }),
    productIds.length > 0
      ? serviceDb
          .from('product_assets')
          .select('id,product_id,kind,object_path,mime_type,byte_size,alt_text,sort_order,status,created_at')
          .in('product_id', productIds)
          .order('sort_order', { ascending: true })
      : Promise.resolve({ data: [], error: null }),
    productIds.length > 0
      ? serviceDb
          .from('moderation_events')
          .select('id,product_id,actor_id,action,from_status,to_status,maker_note,created_at')
          .in('product_id', productIds)
          .order('created_at', { ascending: false })
      : Promise.resolve({ data: [], error: null }),
    productIds.length > 0
      ? serviceDb
          .from('moderation_internal_notes')
          .select('id,event_id,product_id,author_id,note,created_at')
          .in('product_id', productIds)
          .order('created_at', { ascending: false })
      : Promise.resolve({ data: [], error: null }),
    profileIds.length > 0
      ? serviceDb.from('profiles').select('id,handle,display_name').in('id', profileIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (commentsRes.error || eventsRes.error || notesRes.error) {
    const err = commentsRes.error ?? eventsRes.error ?? notesRes.error;
    return isMissingModerationSetup(err)
      ? reply({ error: 'MODERATION_NOT_CONFIGURED' }, 503)
      : reply({ error: 'ADMIN_QUEUE_UNAVAILABLE' }, 503);
  }

  const assets = assetsRes.data ?? [];
  const signedMap = new Map<string, string>();
  if (assets.length > 0) {
    try {
      const signed = await serviceDb.storage.from('product-assets').createSignedUrls(
        assets.map(a => a.object_path),
        300,
      );
      if (!signed.error && signed.data) {
        for (const item of signed.data) {
          if (item.path && item.signedUrl) signedMap.set(item.path, item.signedUrl);
        }
      }
    } catch {
      // Signed URLs unavailable in mocked/offline checks.
    }
  }

  const profileMap = new Map((profilesRes.data ?? []).map(p => [p.id, p]));
  const catsByProduct = new Map<string, string[]>();
  for (const row of catsRes.data ?? []) {
    const list = catsByProduct.get(row.product_id) ?? [];
    list.push(row.category_slug);
    catsByProduct.set(row.product_id, list);
  }
  const commentsByProduct = new Map<string, string>();
  for (const row of commentsRes.data ?? []) {
    commentsByProduct.set(row.product_id, row.comment ?? '');
  }

  return reply({
    products: products.map(p => ({
      id: p.id,
      makerId: p.maker_id,
      maker: profileMap.get(p.maker_id) ?? null,
      slug: p.slug,
      name: p.name,
      tagline: p.tagline,
      description: p.description,
      websiteUrl: p.website_url,
      canonicalUrl: p.canonical_url,
      pricing: p.pricing,
      platform: p.platform,
      platforms: p.platforms ?? [],
      technologies: p.technologies ?? [],
      socialLinks: p.social_links ?? {},
      audience: p.audience ?? '',
      alternatives: p.alternatives ?? '',
      launchComment: commentsByProduct.get(p.id) ?? '',
      features: p.features,
      status: p.status,
      createdAt: p.created_at,
      updatedAt: p.updated_at,
      categories: catsByProduct.get(p.id) ?? [],
      assets: assets
        .filter(a => a.product_id === p.id)
        .map(a => ({
          id: a.id,
          kind: a.kind,
          mimeType: a.mime_type,
          byteSize: a.byte_size,
          altText: a.alt_text,
          status: a.status,
          signedUrl: signedMap.get(a.object_path) ?? null,
        })),
      events: (eventsRes.data ?? [])
        .filter(e => e.product_id === p.id)
        .map(e => ({
          id: e.id,
          actorId: e.actor_id,
          action: e.action,
          fromStatus: e.from_status,
          toStatus: e.to_status,
          makerNote: e.maker_note,
          createdAt: e.created_at,
        })),
      internalNotes: (notesRes.data ?? [])
        .filter(n => n.product_id === p.id)
        .map(n => ({
          id: n.id,
          eventId: n.event_id,
          authorId: n.author_id,
          note: n.note,
          createdAt: n.created_at,
        })),
    })),
    reports: reports.map(r => ({
      id: r.id,
      productId: r.product_id,
      reporter: profileMap.get(r.reporter_id) ?? { id: r.reporter_id, handle: 'unknown', display_name: 'Unknown' },
      reason: r.reason,
      details: r.details,
      evidenceUrl: r.evidence_url,
      status: r.status,
      resolutionNote: r.resolution_note,
      resolvedBy: r.resolved_by,
      resolvedAt: r.resolved_at,
      createdAt: r.created_at,
    })),
  });
}

export async function POST(request: Request): Promise<Response> {
  if (!isSameOriginMutation(request)) return reply({ error: 'ORIGIN_REJECTED' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return reply({ error: 'JSON_REQUIRED' }, 415);
  }

  const admin = await requireAdmin();
  if (!admin.ok) return admin.response;

  let command: z.infer<typeof adminModerationCommandSchema>;
  try {
    command = adminModerationCommandSchema.parse(JSON.parse(await boundedBody(request, 36_000)));
  } catch (error) {
    return error instanceof BodyTooLarge
      ? reply({ error: 'REQUEST_TOO_LARGE' }, 413)
      : reply({ error: 'INVALID_MODERATION_COMMAND' }, 400);
  }

  const serviceDb = createServiceDatabase();

  async function recordAudit(args: {
    productId: string;
    action:
      | 'edited'
      | 'approved'
      | 'rejected'
      | 'hidden'
      | 'restored'
      | 'asset_approved'
      | 'asset_rejected'
      | 'report_resolved'
      | 'ownership_transferred';
    fromStatus: ProductStatus | null;
    toStatus: ProductStatus | null;
    makerNote?: string;
    internalNote?: string;
  }): Promise<void> {
    const ev = await serviceDb
      .from('moderation_events')
      .insert({
        product_id: args.productId,
        actor_id: admin.ok ? admin.profileId : null,
        action: args.action,
        from_status: args.fromStatus,
        to_status: args.toStatus,
        maker_note: (args.makerNote ?? '').trim(),
      })
      .select('id')
      .single();

    if (args.internalNote?.trim() && ev.data) {
      await serviceDb.from('moderation_internal_notes').insert({
        event_id: ev.data.id,
        product_id: args.productId,
        author_id: admin.ok ? admin.profileId : null,
        note: args.internalNote.trim(),
      });
    }
  }

  if (command.command === 'resolve_report') {
    const existingReport = await serviceDb
      .from('product_reports')
      .select('id,product_id,status')
      .eq('id', command.reportId)
      .maybeSingle();

    if (existingReport.error) {
      return isMissingModerationSetup(existingReport.error)
        ? reply({ error: 'MODERATION_NOT_CONFIGURED' }, 503)
        : reply({ error: 'ADMIN_ACTION_FAILED' }, 503);
    }
    if (!existingReport.data) return reply({ error: 'REPORT_NOT_FOUND' }, 404);

    const updatedReport = await serviceDb
      .from('product_reports')
      .update({
        status: command.status,
        resolution_note: (command.resolutionNote ?? '').trim(),
        resolved_by: command.status === 'reviewing' ? null : admin.profileId,
        resolved_at: command.status === 'reviewing' ? null : new Date().toISOString(),
      })
      .eq('id', existingReport.data.id)
      .select('id,product_id,status,resolution_note,resolved_at')
      .single();

    if (updatedReport.error || !updatedReport.data) return reply({ error: 'ADMIN_ACTION_FAILED' }, 503);

    await recordAudit({
      productId: existingReport.data.product_id,
      action: 'report_resolved',
      fromStatus: null,
      toStatus: null,
      makerNote: command.status === 'resolved' ? command.resolutionNote : '',
      internalNote: command.internalNote ?? `Report ${command.reportId} marked ${command.status}`,
    });

    return reply({ report: updatedReport.data });
  }

  const currentRes = await serviceDb
    .from('products')
    .select('id,maker_id,status,canonical_url,website_url')
    .eq('id', command.productId)
    .maybeSingle();

  if (currentRes.error) {
    return isMissingModerationSetup(currentRes.error)
      ? reply({ error: 'MODERATION_NOT_CONFIGURED' }, 503)
      : reply({ error: 'ADMIN_ACTION_FAILED' }, 503);
  }
  if (!currentRes.data) return reply({ error: 'PRODUCT_NOT_FOUND' }, 404);
  const current = currentRes.data;

  if (command.command === 'approve' || command.command === 'reject' || command.command === 'hide' || command.command === 'restore') {
    if (command.command === 'approve' && current.status !== 'pending_review') {
      return reply(
        {
          error: 'PRODUCT_NOT_PENDING_REVIEW',
          message: 'Only submissions in pending_review can be approved.',
        },
        409,
      );
    }
    const nextStatus: ProductStatus =
      command.command === 'approve'
        ? 'approved'
        : command.command === 'reject'
          ? 'rejected'
          : command.command === 'hide'
            ? 'hidden'
            : command.toStatus;

    const canonicalUrl = current.canonical_url ?? canonicalProductUrl(current.website_url);
    const updated = await serviceDb
      .from('products')
      .update({ status: nextStatus, canonical_url: canonicalUrl })
      .eq('id', current.id)
      .select('id,status,canonical_url,updated_at')
      .single();

    if (updated.error || !updated.data) {
      if (updated.error?.code === '23505') {
        return reply(
          { error: 'DUPLICATE_URL', message: 'Another active product already holds this canonical URL.' },
          409,
        );
      }
      if (updated.error?.code === '23514') {
        return reply({ error: 'INVALID_MODERATION_COMMAND' }, 400);
      }
      return isMissingModerationSetup(updated.error)
        ? reply({ error: 'MODERATION_NOT_CONFIGURED' }, 503)
        : reply({ error: 'ADMIN_ACTION_FAILED' }, 503);
    }

    if (command.command === 'approve' && command.approvePendingAssets) {
      const assetsUpdate = await serviceDb
        .from('product_assets')
        .update({ status: 'approved' })
        .eq('product_id', current.id)
        .eq('status', 'pending');
      if (assetsUpdate.error) return reply({ error: 'ADMIN_ACTION_FAILED' }, 503);
    }

    await recordAudit({
      productId: current.id,
      action:
        command.command === 'approve'
          ? 'approved'
          : command.command === 'reject'
            ? 'rejected'
            : command.command === 'hide'
              ? 'hidden'
              : 'restored',
      fromStatus: current.status,
      toStatus: nextStatus,
      makerNote: command.makerNote,
      internalNote: command.internalNote,
    });

    return reply({ product: updated.data });
  }

  if (command.command === 'edit') {
    const canonicalUrl = canonicalProductUrl(command.data.websiteUrl);
    const editCategories =
      command.data.categories && command.data.categories.length > 0
        ? Array.from(new Set(command.data.categories)).slice(0, 3)
        : [command.data.category!];
    const editPlatforms = command.data.platforms;
    const platformLabel =
      editPlatforms && editPlatforms.length > 0
        ? editPlatforms.join(', ').slice(0, 80)
        : command.data.platform;

    const updated = await serviceDb
      .rpc('admin_edit_product_revision', {
        p_product_id: current.id,
        p_actor_id: admin.profileId,
        p_name: command.data.name,
        p_tagline: command.data.tagline,
        p_description: command.data.description,
        p_website_url: command.data.websiteUrl,
        p_canonical_url: canonicalUrl,
        p_pricing: command.data.pricing,
        p_platform: platformLabel,
        p_platforms: editPlatforms ?? null,
        p_technologies: command.data.technologies ?? null,
        p_social_links: command.data.socialLinks ?? null,
        p_audience: command.data.audience,
        p_alternatives: command.data.alternatives,
        p_features: command.data.features,
        p_categories: editCategories,
        p_launch_comment: command.data.launchComment,
        p_maker_note: command.makerNote ?? '',
        p_internal_note: command.internalNote ?? '',
      })
      .single();

    if (updated.error || !updated.data) {
      if (updated.error?.code === '23505') {
        return reply(
          { error: 'DUPLICATE_URL', message: 'Another active product already holds this canonical URL.' },
          409,
        );
      }
      if (updated.error?.code === '23514') {
        return reply({ error: 'INVALID_MODERATION_COMMAND' }, 400);
      }
      return isMissingModerationSetup(updated.error)
        ? reply({ error: 'MODERATION_NOT_CONFIGURED' }, 503)
        : reply({ error: 'ADMIN_ACTION_FAILED' }, 503);
    }

    return reply({ product: updated.data });
  }

  if (command.command === 'asset_status') {
    const updatedAsset = await serviceDb
      .from('product_assets')
      .update({ status: command.assetStatus })
      .eq('id', command.assetId)
      .eq('product_id', current.id)
      .select('id,product_id,status')
      .maybeSingle();

    if (updatedAsset.error) return reply({ error: 'ADMIN_ACTION_FAILED' }, 503);
    if (!updatedAsset.data) return reply({ error: 'ASSET_NOT_FOUND' }, 404);

    await recordAudit({
      productId: current.id,
      action: command.assetStatus === 'approved' ? 'asset_approved' : 'asset_rejected',
      fromStatus: current.status,
      toStatus: current.status,
      makerNote: command.makerNote,
      internalNote: command.internalNote,
    });

    return reply({ asset: updatedAsset.data });
  }

  // transfer_ownership
  const targetProfile = await serviceDb
    .from('profiles')
    .select('id,handle,display_name')
    .eq('id', command.targetProfileId)
    .maybeSingle();

  if (targetProfile.error || !targetProfile.data) {
    return reply({ error: 'TARGET_PROFILE_NOT_FOUND' }, 404);
  }

  const transferred = await serviceDb
    .from('products')
    .update({ maker_id: targetProfile.data.id, source_draft_id: null })
    .eq('id', current.id)
    .select('id,maker_id,status')
    .single();

  if (transferred.error || !transferred.data) return reply({ error: 'ADMIN_ACTION_FAILED' }, 503);

  await recordAudit({
    productId: current.id,
    action: 'ownership_transferred',
    fromStatus: current.status,
    toStatus: current.status,
    makerNote: command.makerNote ?? `Ownership updated to ${targetProfile.data.display_name}.`,
    internalNote:
      command.internalNote ??
      `Transferred maker_id from ${current.maker_id} to ${targetProfile.data.id}`,
  });

  return reply({ product: transferred.data, newMaker: targetProfile.data });
}
