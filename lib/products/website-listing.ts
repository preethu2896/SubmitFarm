import 'server-only';
import { canonicalProductUrl } from '@/lib/products/canonical-url';
import type { createUserDatabase } from '@/lib/supabase/server';

export async function findWebsiteListing(
  db: ReturnType<typeof createUserDatabase>,
  website: string,
  makerId?: string,
) {
  const key = canonicalProductUrl(website);
  const base = db.from('products').select('maker_id,status,slug').eq('canonical_url', key).eq('is_sample', false);
  const visiblePublication = 'and(status.eq.published,published_at.lte.now)';
  const result = await (makerId
    ? base.or(`${visiblePublication},and(maker_id.eq.${makerId},status.in.(pending_review,approved,published))`)
    : base.eq('status', 'published').lte('published_at', 'now'))
    .limit(1).maybeSingle();
  if (result.error) throw result.error;
  if (!result.data) return null;

  if (makerId === result.data.maker_id) {
    return {
      message: 'This website already has a submission in your account.',
      href: '/dashboard',
      linkLabel: 'View your submission',
    };
  }

  return {
    message: 'This website already has a product listing.',
    href: `/products/${encodeURIComponent(result.data.slug)}`,
    linkLabel: 'View existing listing',
  };
}
