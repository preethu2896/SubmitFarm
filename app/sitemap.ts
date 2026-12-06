import type { MetadataRoute } from 'next';
import { absoluteUrl, allowIndexing } from '@/lib/site';
import { contentPages } from '@/lib/content';

export default function sitemap(): MetadataRoute.Sitemap {
  if (!allowIndexing) return [];
  // Fictional product/category fixtures must not enter a production sitemap.
  return ['/', '/products', '/categories', '/pricing', ...Object.keys(contentPages).map(key => `/${key}`)].map(path => ({ url: absoluteUrl(path) }));
}
