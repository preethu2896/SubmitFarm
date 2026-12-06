const WINDOW_MS = 60_000;
const MAX_REQUESTS = 12;
const buckets = new Map<string, number[]>();

export function resetScrapeRateLimit(): void {
  buckets.clear();
}

export function allowScrapeClient(request: Request): boolean {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const key = forwarded || request.headers.get('x-real-ip')?.trim() || 'local';
  const now = Date.now();
  const recent = (buckets.get(key) ?? []).filter(ts => now - ts < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    buckets.set(key, recent);
    return false;
  }
  recent.push(now);
  buckets.set(key, recent);
  return true;
}
