import { beforeEach, describe, expect, it, vi } from 'vitest';
import { inspectImageUpload, InvalidImageError, MAX_DRAFT_ASSET_BYTES } from '@/lib/assets/validate-image';

const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
const jpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const webpBytes = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
]);

const draftId = '11111111-1111-4111-8111-111111111111';
const assetId = '22222222-2222-4222-8222-222222222222';

const mockState = vi.hoisted(() => ({
  session: null as null | { userId: string; getToken: () => Promise<string | null> },
  ownedDraft: { data: { id: '11111111-1111-4111-8111-111111111111' } as unknown, error: null as unknown },
  existingAssets: { data: [] as Array<{ id: string; kind: string }>, error: null as unknown },
  uploadResult: { error: null as unknown },
  insertResult: {
    data: {
      id: '22222222-2222-4222-8222-222222222222',
      draft_id: '11111111-1111-4111-8111-111111111111',
      kind: 'logo',
      mime_type: 'image/png',
      byte_size: 10,
      alt_text: '',
      status: 'pending',
      created_at: '2026-12-06T00:00:00Z',
    } as unknown,
    error: null as unknown,
  },
  deleteResult: { data: { id: '22222222-2222-4222-8222-222222222222', object_path: 'prof/draft/asset.png' } as unknown, error: null as unknown },
  removedPaths: [] as string[],
}));

vi.mock('@/lib/auth/account', () => ({
  verifiedSession: vi.fn(async () => mockState.session),
  readAccount: vi.fn(async () => ({ state: 'ready', profile: { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' }, isAdmin: false })),
}));

vi.mock('@/lib/supabase/server', () => ({
  createUserDatabase: vi.fn(() => ({
    from: (table: string) => {
      if (table === 'account_drafts') {
        return {
          select: () => ({
            eq: () => ({ maybeSingle: async () => mockState.ownedDraft }),
          }),
        };
      }
      if (table === 'draft_assets') {
        return {
          select: () => ({
            eq: () =>
              Object.assign(Promise.resolve(mockState.existingAssets), {
                order: async () => mockState.existingAssets,
              }),
          }),
          delete: () => ({
            eq: () => ({
              select: () => ({ maybeSingle: async () => mockState.deleteResult }),
            }),
          }),
        };
      }
      throw new Error(`Unexpected table: ${table}`);
    },
  })),
  createServiceDatabase: vi.fn(() => ({
    storage: {
      from: () => ({
        upload: async () => mockState.uploadResult,
        remove: async (paths: string[]) => {
          mockState.removedPaths.push(...paths);
          return { error: null };
        },
        createSignedUrl: async () => ({ data: { signedUrl: 'https://signed.example/asset.png' }, error: null }),
        createSignedUrls: async () => ({ data: [], error: null }),
      }),
    },
    from: () => ({
      insert: () => ({
        select: () => ({ single: async () => mockState.insertResult }),
      }),
    }),
  })),
}));

import { DELETE, GET, POST } from '@/app/api/account/drafts/assets/route';

describe('image magic-byte validation', () => {
  it('accepts valid PNG, JPEG, and WebP headers', () => {
    expect(inspectImageUpload(pngBytes)).toEqual({ mimeType: 'image/png', extension: 'png', byteSize: pngBytes.length });
    expect(inspectImageUpload(jpegBytes)).toEqual({ mimeType: 'image/jpeg', extension: 'jpg', byteSize: jpegBytes.length });
    expect(inspectImageUpload(webpBytes)).toEqual({ mimeType: 'image/webp', extension: 'webp', byteSize: webpBytes.length });
  });

  it('rejects empty files, SVG markup, and oversized files', () => {
    expect(() => inspectImageUpload(new Uint8Array())).toThrow(InvalidImageError);
    expect(() => inspectImageUpload(new TextEncoder().encode('<svg onload="alert(1)"/>'))).toThrow(InvalidImageError);
    expect(() => inspectImageUpload(new Uint8Array(MAX_DRAFT_ASSET_BYTES + 1))).toThrow(InvalidImageError);
  });
});

describe('/api/account/drafts/assets route boundaries', () => {
  beforeEach(() => {
    mockState.session = { userId: 'user_a', getToken: async () => 'tok' };
    mockState.ownedDraft = { data: { id: draftId }, error: null };
    mockState.existingAssets = { data: [], error: null };
    mockState.uploadResult = { error: null };
    mockState.insertResult = {
      data: {
        id: assetId,
        draft_id: draftId,
        kind: 'logo',
        mime_type: 'image/png',
        byte_size: pngBytes.length,
        alt_text: '',
        status: 'pending',
        created_at: '2026-12-06T00:00:00Z',
      },
      error: null,
    };
    mockState.deleteResult = { data: { id: assetId, object_path: 'prof/draft/asset.png' }, error: null };
    mockState.removedPaths = [];
  });

  it('requires authentication for GET, POST, and DELETE', async () => {
    mockState.session = null;
    expect((await GET(new Request(`http://localhost:3000/api/account/drafts/assets?draftId=${draftId}`))).status).toBe(401);

    const form = new FormData();
    form.append('draftId', draftId);
    form.append('kind', 'logo');
    form.append('file', new File([pngBytes], 'logo.png', { type: 'image/png' }));
    expect(
      (await POST(new Request('http://localhost:3000/api/account/drafts/assets', { method: 'POST', headers: { origin: 'http://localhost:3000' }, body: form }))).status,
    ).toBe(401);

    expect(
      (await DELETE(new Request('http://localhost:3000/api/account/drafts/assets', { method: 'DELETE', headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' }, body: JSON.stringify({ id: assetId }) }))).status,
    ).toBe(401);
  });

  it('rejects cross-origin uploads, spoofed SVGs, and unowned drafts', async () => {
    const svgForm = new FormData();
    svgForm.append('draftId', draftId);
    svgForm.append('kind', 'logo');
    svgForm.append('file', new File(['<svg></svg>'], 'fake.png', { type: 'image/png' }));

    expect(
      (await POST(new Request('http://localhost:3000/api/account/drafts/assets', { method: 'POST', headers: { origin: 'https://evil.invalid' }, body: svgForm }))).status,
    ).toBe(403);

    expect(
      (await POST(new Request('http://localhost:3000/api/account/drafts/assets', { method: 'POST', headers: { origin: 'http://localhost:3000' }, body: svgForm }))).status,
    ).toBe(400);

    const validForm = new FormData();
    validForm.append('draftId', draftId);
    validForm.append('kind', 'logo');
    validForm.append('file', new File([pngBytes], 'logo.png', { type: 'image/png' }));

    mockState.ownedDraft = { data: null, error: null };
    expect(
      (await POST(new Request('http://localhost:3000/api/account/drafts/assets', { method: 'POST', headers: { origin: 'http://localhost:3000' }, body: validForm }))).status,
    ).toBe(404);
  });

  it('enforces logo limit and cleans up storage if DB insert fails', async () => {
    const validForm = new FormData();
    validForm.append('draftId', draftId);
    validForm.append('kind', 'logo');
    validForm.append('file', new File([pngBytes], 'logo.png', { type: 'image/png' }));

    mockState.existingAssets = { data: [{ id: assetId, kind: 'logo' }], error: null };
    expect(
      (await POST(new Request('http://localhost:3000/api/account/drafts/assets', { method: 'POST', headers: { origin: 'http://localhost:3000' }, body: validForm }))).status,
    ).toBe(409);

    mockState.existingAssets = { data: [], error: null };
    mockState.insertResult = { data: null, error: { code: '50000' } };
    const failed = await POST(
      new Request('http://localhost:3000/api/account/drafts/assets', {
        method: 'POST',
        headers: { origin: 'http://localhost:3000' },
        body: validForm,
      }),
    );
    expect(failed.status).toBe(503);
    expect(mockState.removedPaths.length).toBe(1);
  });

  it('uploads valid image with signed preview URL and deletes owned asset', async () => {
    const validForm = new FormData();
    validForm.append('draftId', draftId);
    validForm.append('kind', 'logo');
    validForm.append('file', new File([pngBytes], 'logo.png', { type: 'image/png' }));

    const ok = await POST(
      new Request('http://localhost:3000/api/account/drafts/assets', {
        method: 'POST',
        headers: { origin: 'http://localhost:3000' },
        body: validForm,
      }),
    );
    expect(ok.status).toBe(200);
    expect((await ok.json()).asset.signedUrl).toBe('https://signed.example/asset.png');

    const del = await DELETE(
      new Request('http://localhost:3000/api/account/drafts/assets', {
        method: 'DELETE',
        headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' },
        body: JSON.stringify({ id: assetId }),
      }),
    );
    expect(del.status).toBe(200);
    expect(mockState.removedPaths).toContain('prof/draft/asset.png');
  });
});
