import { siteUrl } from '@/lib/site';

export function launchBadgeUrls(slug: string) {
  const encoded = encodeURIComponent(slug);
  const base = process.env.NEXT_PUBLIC_APP_URL ? siteUrl : 'https://submit-farm.vercel.app';
  return {
    target: new URL(`/products/${encoded}`, base),
    image: new URL(`/api/badge/${encoded}`, base),
  };
}
