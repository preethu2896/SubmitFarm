import { beforeEach, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  signedIn: true,
  rpc: vi.fn(),
}));
vi.mock('@/lib/auth/account', () => ({
  verifiedSession: async () => state.signedIn ? { getToken: async () => 'test-token' } : null,
}));
vi.mock('@/lib/supabase/server', () => ({
  createUserDatabase: () => ({ rpc: state.rpc }),
}));

import { POST } from '@/app/api/votes/weekly/route';

const productId = 'bf110000-0000-4000-8000-000000000001';
const url = 'http://localhost:3000/api/votes/weekly';
const request = (body: unknown, origin = 'http://localhost:3000') => new Request(url, {
  method: 'POST',
  headers: { origin, 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

beforeEach(() => {
  state.signedIn = true;
  state.rpc.mockReset();
});

it('requires a same-origin authenticated request and rejects a caller-supplied voter', async () => {
  expect((await POST(request({ productId, voted: true }, 'https://outside.example'))).status).toBe(403);
  expect((await POST(request({ productId, voted: true, voterId: productId }))).status).toBe(400);
  state.signedIn = false;
  expect((await POST(request({ productId, voted: true }))).status).toBe(401);
  expect(state.rpc).not.toHaveBeenCalled();
});

it('returns the confirmed server state and passes only the product and requested vote state to PostgreSQL', async () => {
  state.rpc.mockReturnValue({ single: async () => ({ data: { voted: true, vote_count: 4 }, error: null }) });
  const result = await POST(request({ productId, voted: true }));
  expect(result.status).toBe(200);
  expect(await result.json()).toEqual({ voted: true, voteCount: 4 });
  expect(state.rpc).toHaveBeenCalledWith('set_weekly_launch_vote', { p_product_id: productId, p_voted: true });
});

it.each([['SELF_VOTE', 403], ['VOTING_CLOSED', 409], ['VOTE_RATE_LIMITED', 429]])(
  'reports %s from the database instead of changing the displayed count', async (message, status) => {
    state.rpc.mockReturnValue({ single: async () => ({ data: null, error: { message } }) });
    const result = await POST(request({ productId, voted: false }));
    expect(result.status).toBe(status);
    expect(await result.json()).toMatchObject({ error: message });
  },
);
