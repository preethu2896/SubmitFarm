/** Bound both response and JSON-body loading; no account request waits forever. */
export async function workspaceJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(response.status === 401 ? 'SIGN_IN_REQUIRED' : 'WORKSPACE_UNAVAILABLE');
  return await response.json() as T;
}
