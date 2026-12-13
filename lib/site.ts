import type { Metadata } from 'next';

export const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
export const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true';
export const homepageIntro = 'Paste your website and we’ll draft your launch page. Review it, then submit it for a spot on the weekly board, where people can discover and vote for your product.';
export function absoluteUrl(path = '/'): string { return new URL(path, siteUrl).toString(); }
export function pageMetadata(title: string, description: string, path: string, noindex = false): Metadata {
  return {
    title, description,
    alternates: { canonical: path, types: { 'text/markdown': path === '/' ? '/index.md' : `${path}.md` } },
    robots: { index: allowIndexing && !noindex, follow: true },
    openGraph: { title, description, url: absoluteUrl(path), siteName: 'SubmitFarm', type: 'website', images: [{ url: '/opengraph-image', width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description, images: ['/opengraph-image'] },
  };
}
export function jsonLd(value: unknown): string { return JSON.stringify(value).replace(/</g, '\\u003c'); }
