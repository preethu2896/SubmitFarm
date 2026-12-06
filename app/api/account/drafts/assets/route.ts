import crypto from 'node:crypto';
import { z } from 'zod';
import { readAccount, verifiedSession } from '@/lib/auth/account';
import { isSameOriginMutation } from '@/lib/auth/navigation';
import { BodyTooLarge, boundedBody } from '@/lib/auth/request-body';
import {
  buildDraftAssetPath,
  inspectImageUpload,
  InvalidImageError,
  MAX_DRAFT_ASSET_BYTES,
  MAX_DRAFT_LOGOS,
  MAX_DRAFT_SCREENSHOTS,
} from '@/lib/assets/validate-image';
import { createServiceDatabase, createUserDatabase } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const reply = (data: unknown, status = 200): Response => Response.json(data, { status, headers });

const uuidSchema = z.uuid();
const kindSchema = z.enum(['logo', 'screenshot']);

function isMissingStorageSetup(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  const msg = (error.message ?? '').toLowerCase();
  return error.code === '42P01' || error.code === 'PGRST205' || msg.includes('bucket') || msg.includes('draft_assets');
}

export async function GET(request: Request): Promise<Response> {
  const session = await verifiedSession();
  if (!session) return reply({ error: 'SIGN_IN_REQUIRED' }, 401);
  const account = await readAccount(session);
  if (account.state !== 'ready') return reply({ error: 'SIGN_IN_REQUIRED' }, 401);

  const rawDraftId = new URL(request.url).searchParams.get('draftId') ?? '';
  const parsedId = uuidSchema.safeParse(rawDraftId);
  if (!parsedId.success) return reply({ error: 'INVALID_DRAFT_ID' }, 400);

  const userDb = createUserDatabase(session.getToken);
  const result = await userDb
    .from('draft_assets')
    .select('id,draft_id,kind,object_path,mime_type,byte_size,alt_text,status,created_at')
    .eq('draft_id', parsedId.data)
    .order('created_at', { ascending: true });

  if (result.error) {
    return isMissingStorageSetup(result.error)
      ? reply({ error: 'ASSETS_NOT_CONFIGURED' }, 503)
      : reply({ error: 'ASSETS_UNAVAILABLE' }, 503);
  }

  const rows = result.data ?? [];
  if (rows.length === 0) return reply({ assets: [] });

  const signedMap = new Map<string, string>();
  try {
    const serviceDb = createServiceDatabase();
    const signed = await serviceDb.storage
      .from('draft-assets')
      .createSignedUrls(rows.map(r => r.object_path), 300);
    if (!signed.error && signed.data) {
      for (const item of signed.data) {
        if (item.path && item.signedUrl) signedMap.set(item.path, item.signedUrl);
      }
    }
  } catch {
    // Return metadata even if storage signing is unavailable locally.
  }

  return reply({
    assets: rows.map(row => ({
      id: row.id,
      draftId: row.draft_id,
      kind: row.kind,
      mimeType: row.mime_type,
      byteSize: row.byte_size,
      altText: row.alt_text,
      status: row.status,
      createdAt: row.created_at,
      signedUrl: signedMap.get(row.object_path) ?? null,
    })),
  });
}

export async function POST(request: Request): Promise<Response> {
  if (!isSameOriginMutation(request)) return reply({ error: 'ORIGIN_REJECTED' }, 403);
  const session = await verifiedSession();
  if (!session) return reply({ error: 'SIGN_IN_REQUIRED' }, 401);
  const account = await readAccount(session);
  if (account.state !== 'ready') return reply({ error: 'SIGN_IN_REQUIRED' }, 401);

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return reply({ error: 'INVALID_UPLOAD' }, 400);
  }

  const draftId = uuidSchema.safeParse(formData.get('draftId'));
  const kind = kindSchema.safeParse(formData.get('kind'));
  const rawAlt = formData.get('altText');
  const altText = typeof rawAlt === 'string' ? rawAlt.trim().slice(0, 300) : '';
  const file = formData.get('file');

  if (!draftId.success || !kind.success || !(file instanceof File)) {
    return reply({ error: 'INVALID_UPLOAD' }, 400);
  }

  if (file.size > MAX_DRAFT_ASSET_BYTES) {
    return reply({ error: 'IMAGE_TOO_LARGE', message: 'Images must be 5 MB or smaller.' }, 413);
  }

  let inspected: ReturnType<typeof inspectImageUpload>;
  const rawBytes = new Uint8Array(await file.arrayBuffer());
  try {
    inspected = inspectImageUpload(rawBytes);
  } catch (error) {
    return reply(
      { error: 'UNSUPPORTED_IMAGE_FORMAT', message: error instanceof InvalidImageError ? error.message : 'Unsupported image.' },
      400,
    );
  }

  const userDb = createUserDatabase(session.getToken);
  const ownedDraft = await userDb
    .from('account_drafts')
    .select('id')
    .eq('id', draftId.data)
    .maybeSingle();

  if (ownedDraft.error) return reply({ error: 'DRAFTS_UNAVAILABLE' }, 503);
  if (!ownedDraft.data) return reply({ error: 'DRAFT_NOT_FOUND' }, 404);

  const existingAssets = await userDb
    .from('draft_assets')
    .select('id,kind')
    .eq('draft_id', draftId.data);

  if (existingAssets.error) {
    return isMissingStorageSetup(existingAssets.error)
      ? reply({ error: 'ASSETS_NOT_CONFIGURED' }, 503)
      : reply({ error: 'ASSETS_UNAVAILABLE' }, 503);
  }

  const sameKindCount = (existingAssets.data ?? []).filter(a => a.kind === kind.data).length;
  const maxAllowed = kind.data === 'logo' ? MAX_DRAFT_LOGOS : MAX_DRAFT_SCREENSHOTS;
  if (sameKindCount >= maxAllowed) {
    return reply(
      {
        error: 'ASSET_LIMIT_REACHED',
        message:
          kind.data === 'logo'
            ? 'Remove the existing logo before uploading a replacement.'
            : `You can attach up to ${MAX_DRAFT_SCREENSHOTS} screenshots per draft.`,
      },
      409,
    );
  }

  const assetId = crypto.randomUUID();
  const objectPath = buildDraftAssetPath(account.profile.id, draftId.data, assetId, inspected.extension);
  const serviceDb = createServiceDatabase();

  const uploaded = await serviceDb.storage.from('draft-assets').upload(objectPath, rawBytes, {
    contentType: inspected.mimeType,
    upsert: false,
  });

  if (uploaded.error) {
    return isMissingStorageSetup(uploaded.error)
      ? reply({ error: 'ASSETS_NOT_CONFIGURED' }, 503)
      : reply({ error: 'UPLOAD_FAILED' }, 503);
  }

  const inserted = await serviceDb
    .from('draft_assets')
    .insert({
      id: assetId,
      draft_id: draftId.data,
      maker_id: account.profile.id,
      kind: kind.data,
      storage_bucket: 'draft-assets',
      object_path: objectPath,
      mime_type: inspected.mimeType,
      byte_size: inspected.byteSize,
      alt_text: altText,
      status: 'pending',
    })
    .select('id,draft_id,kind,mime_type,byte_size,alt_text,status,created_at')
    .single();

  if (inserted.error || !inserted.data) {
    await serviceDb.storage.from('draft-assets').remove([objectPath]);
    return reply({ error: 'UPLOAD_FAILED' }, 503);
  }

  const signed = await serviceDb.storage.from('draft-assets').createSignedUrl(objectPath, 300);

  return reply({
    asset: {
      id: inserted.data.id,
      draftId: inserted.data.draft_id,
      kind: inserted.data.kind,
      mimeType: inserted.data.mime_type,
      byteSize: inserted.data.byte_size,
      altText: inserted.data.alt_text,
      status: inserted.data.status,
      createdAt: inserted.data.created_at,
      signedUrl: signed.data?.signedUrl ?? null,
    },
  });
}

export async function DELETE(request: Request): Promise<Response> {
  if (!isSameOriginMutation(request)) return reply({ error: 'ORIGIN_REJECTED' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply({ error: 'JSON_REQUIRED' }, 415);

  const session = await verifiedSession();
  if (!session) return reply({ error: 'SIGN_IN_REQUIRED' }, 401);
  const account = await readAccount(session);
  if (account.state !== 'ready') return reply({ error: 'SIGN_IN_REQUIRED' }, 401);

  let assetId: string;
  try {
    const parsed = z.object({ id: uuidSchema }).strict().parse(JSON.parse(await boundedBody(request, 1024)));
    assetId = parsed.id;
  } catch (error) {
    return error instanceof BodyTooLarge ? reply({ error: 'REQUEST_TOO_LARGE' }, 413) : reply({ error: 'INVALID_ASSET_ID' }, 400);
  }

  const userDb = createUserDatabase(session.getToken);
  const deleted = await userDb
    .from('draft_assets')
    .delete()
    .eq('id', assetId)
    .select('id,object_path')
    .maybeSingle();

  if (deleted.error) {
    return isMissingStorageSetup(deleted.error)
      ? reply({ error: 'ASSETS_NOT_CONFIGURED' }, 503)
      : reply({ error: 'DELETE_FAILED' }, 503);
  }
  if (!deleted.data) return reply({ error: 'ASSET_NOT_FOUND' }, 404);

  try {
    await createServiceDatabase().storage.from('draft-assets').remove([deleted.data.object_path]);
  } catch {
    // Metadata row is already removed; storage cleanup failure should not fail user action.
  }

  return reply({ success: true });
}
