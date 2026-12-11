import 'server-only';
import { canonicalProductUrl } from '@/lib/products/canonical-url';
import type { createUserDatabase } from '@/lib/supabase/server';

export async function findWebsiteListing(
  db: ReturnType<typeof createUserDatabase>,
  website: string,
  makerId?: string,
) {
  const key = canonicalProductUrl(website);
  const base = db.from('products').select('maker_id,status,slug,published_at,launch_week_start')
    .eq('canonical_url', key).eq('is_sample', false);
  const visiblePublication = 'and(status.eq.published,published_at.lte.now)';
  const result = await (makerId
    ? base.or(`${visiblePublication},and(maker_id.eq.${makerId},status.in.(pending_review,approved,published))`)
    : base.eq('status', 'published').lte('published_at', 'now'))
    .limit(1).maybeSingle();
  if (result.error) throw result.error;
  if (!result.data) return null;

  const listing = result.data;
  const host = new URL(website).hostname.replace(/\.$/, '').replace(/^www\./, '');
  if (listing.status === 'published' && listing.published_at && Date.parse(listing.published_at) <= Date.now()) {
    return {
      message: `${host} is already listed.`,
      href: `/products/${encodeURIComponent(listing.slug)}`,
      linkLabel: 'View product',
      dashboardHref: '/dashboard',
    };
  }

  if (makerId !== listing.maker_id) return null;
  return {
    message: listing.status === 'approved' && listing.launch_week_start
      ? `${host} is already scheduled.`
      : `${host} already has a submission in your account.`,
    href: '/dashboard',
    linkLabel: 'View your submission',
  };
}
