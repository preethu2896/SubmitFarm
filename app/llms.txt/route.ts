import { absoluteUrl } from '@/lib/site';
export function GET(): Response {
  const text = `# SubmitFarm\n\n> A product discovery and feedback exchange for independent makers. Currently a build preview with fictional sample listings.\n\n## Read first\n- [How it works](${absoluteUrl('/how-it-works.md')})\n- [Rules](${absoluteUrl('/rules.md')})\n- [Questions](${absoluteUrl('/faq.md')})\n- [Proposed pricing](${absoluteUrl('/pricing.md')})\n\n## Catalog\n- [Sample products](${absoluteUrl('/products.md')})\n- [Categories](${absoluteUrl('/categories.md')})\n\nPublic HTML pages have Markdown twins via .md or Accept: text/markdown. No real reviews, accounts, payments, or activity should be inferred from this preview. A completed test will validate an interval and feedback, not human attention. No traffic, search ranking, or AI citation is guaranteed.\n`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
