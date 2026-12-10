import { parse, type DefaultTreeAdapterTypes } from 'parse5';
import { launchBadgeUrls } from '@/lib/launch-badge';
import { fetchPublicHtml, ScrapeContentError } from './fetch';

type Node = DefaultTreeAdapterTypes.Node;
type Element = DefaultTreeAdapterTypes.Element;

function attribute(node: Element, name: string): string | undefined {
  return node.attrs.find(attr => attr.name === name)?.value;
}

export function hasLaunchBadge(html: string, slug: string): boolean {
  const { target, image } = launchBadgeUrls(slug);
  const pending: { node: Node; matchingLink: boolean }[] = [{ node: parse(html), matchingLink: false }];
  while (pending.length > 0) {
    const { node, matchingLink } = pending.pop()!;
    if ('tagName' in node && (node.tagName === 'template' || node.tagName === 'noscript')) continue;
    let insideLink = matchingLink;
    if ('tagName' in node && node.namespaceURI === 'http://www.w3.org/1999/xhtml') {
      if (node.tagName === 'a') insideLink = attribute(node, 'href') === target.href;
      if (node.tagName === 'img' && insideLink) {
        const src = attribute(node, 'src');
        try {
          const actual = new URL(src ?? '');
          const theme = actual.searchParams.get('theme');
          const type = actual.searchParams.get('type');
          if (actual.origin === image.origin && actual.pathname === image.pathname &&
              !actual.username && !actual.password &&
              (theme === null || theme === 'light' || theme === 'dark') &&
              (type === null || type === 'featured') &&
              actual.searchParams.getAll('theme').length <= 1 &&
              actual.searchParams.getAll('type').length <= 1) return true;
        } catch {
          // Relative or malformed URLs do not point to the official badge.
        }
      }
    }
    if ('childNodes' in node) {
      for (const child of node.childNodes) pending.push({ node: child, matchingLink: insideLink });
    }
  }
  return false;
}

export async function checkWebsiteLaunchBadge(website: string, slug: string): Promise<boolean> {
  const { body, finalUrl } = await fetchPublicHtml(website);
  const domain = (url: string) => new URL(url).hostname.replace(/^www\./, '');
  if (domain(website) !== domain(finalUrl)) {
    throw new ScrapeContentError('Website redirected to a different domain.');
  }
  return hasLaunchBadge(body, slug);
}
