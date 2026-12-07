import { afterEach, expect, test, vi } from 'vitest';
import { workspaceJson } from '@/lib/workspace-request';
afterEach(() => vi.unstubAllGlobals());
test('private workspace reads are uncached, bounded and reject HTTP failures', async () => {
  const request = vi.fn().mockResolvedValue(new Response('{}', { status: 503 }));
  vi.stubGlobal('fetch', request);
  await expect(workspaceJson('/api/account/drafts')).rejects.toThrow('WORKSPACE_UNAVAILABLE');
  expect(request).toHaveBeenCalledWith('/api/account/drafts', expect.objectContaining({ cache: 'no-store', signal: expect.any(AbortSignal) }));
});
test('an empty draft response is valid and malformed JSON is not a successful empty state', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(Response.json({ drafts: [] })).mockResolvedValueOnce(new Response('not json')));
  await expect(workspaceJson('/api/account/drafts')).resolves.toEqual({ drafts: [] });
  await expect(workspaceJson('/api/account/drafts')).rejects.toThrow();
});
