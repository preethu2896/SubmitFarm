import { expect, test } from 'vitest';
import { completionPath, safeReturnPath, signInPath } from '@/lib/auth/navigation';
import { campaignDataFromImport, campaignPackage, campaignProductPath, campaignProductSave } from '@/lib/directories/campaign-products';

test('each campaign package survives sign-in and account setup redirects', () => {
  for (const id of ['starter', 'growth', 'complete'] as const) {
    const returnPath = campaignProductPath(id);
    for (const redirect of [signInPath(returnPath), completionPath(returnPath)]) {
      const url = new URL(redirect, 'https://submitfarm.com');
      expect(safeReturnPath(url.searchParams.get('returnTo'))).toBe(returnPath);
    }
  }
  expect(campaignPackage.safeParse(['starter', 'growth']).success).toBe(false);
  expect(campaignPackage.safeParse('premium').success).toBe(false);
});

test('uses website metadata as editable suggestions and leaves missing facts empty', () => {
  const imported = campaignDataFromImport('https://example.org', {
    title: 'Example',
    description: 'A useful product.',
    categories: ['unknown', 'productivity'],
    logo: 'javascript:alert(1)',
    favicon: 'https://example.org/icon.png',
    ogImage: 'https://example.org/cover.png',
    screenshots: ['https://example.org/another-cover.png'],
  });
  expect(imported).toMatchObject({
    name: 'Example', category: 'productivity', pricing: '',
    logoUrl: 'https://example.org/icon.png', coverUrl: 'https://example.org/cover.png',
  });
  expect(campaignDataFromImport('https://example.org')).toMatchObject({ name: '', category: '', description: '' });
  const payload = {
    action: 'create', id: 'b1800000-0000-4000-8000-000000000003',
    packageId: 'growth', sourceId: null, data: { ...imported, name: 'Edited name', website: 'example.org' },
  };
  expect(campaignProductSave.parse(payload).data).toMatchObject({ name: 'Edited name', website: 'https://example.org' });
  expect(campaignProductSave.safeParse({ ...payload, makerId: 'untrusted' }).success).toBe(false);
  expect(campaignProductSave.safeParse({ ...payload, data: { ...payload.data, website: 'https://x:y@example.org' } }).success).toBe(false);
  expect(campaignProductSave.safeParse({ ...payload, data: { ...payload.data, publish: true } }).success).toBe(false);
});
