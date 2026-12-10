import { fetchPublicHtml, ScrapeTimeoutError } from '@/lib/scraper/fetch';

const websiteHost = (website: string): string => new URL(website).hostname.replace(/^www\./, '');
const riskyCopy = /\b(?:guaranteed returns?|seed phrase|recovery phrase|bank login)\b/i;
const copiedLinks = /https?:\/\//gi;

export async function foundingFreeReview(
  listing: { website: string; name: string; tagline: string; description: string; launchComment?: string },
  fetchPage: typeof fetchPublicHtml = fetchPublicHtml,
): Promise<string | null> {
  const copy = [listing.name, listing.tagline, listing.description, listing.launchComment].join(' ');
  if (riskyCopy.test(copy)) return 'Listing copy contains a financial or credential-related phrase that needs review.';
  if ((copy.match(copiedLinks)?.length ?? 0) > 3) return 'Listing copy contains several external links.';

  try {
    const { body, finalUrl } = await fetchPage(listing.website).catch(error => {
      if (error instanceof ScrapeTimeoutError) return fetchPage(listing.website);
      throw error;
    });
    if (websiteHost(listing.website) !== websiteHost(finalUrl)) {
      return 'Product website redirects to another host. Confirm that it belongs to the listing.';
    }
    if (!/<(?:title|h1|main)\b/i.test(body)) return 'Product website could not be identified from its public HTML.';
  } catch {
    return 'Product website could not be checked. Retry the public URL before approving.';
  }
  return null;
}
