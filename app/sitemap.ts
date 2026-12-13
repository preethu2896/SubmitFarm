import type { MetadataRoute } from 'next';
import { absoluteUrl, allowIndexing } from '@/lib/site';
import { contentPages } from '@/lib/content';
import { publicDirectories } from '@/lib/directories/public-catalog';

export default function sitemap(): MetadataRoute.Sitemap {
  if (!allowIndexing) return [];
  // Fictional product/category fixtures must not enter a production sitemap.
  const directories = publicDirectories
    .filter(directory => directory.evidence !== 'limited')
    .map(directory => `/directories/${directory.id}`);
  return ['/', '/products', '/categories', '/pricing', '/directories', ...directories, ...Object.keys(contentPages).map(key => `/${key}`)]
    .map(path => ({ url: absoluteUrl(path) }));
}
