import Link from 'next/link';
import { ArrowUpRight, Trophy } from 'lucide-react';
import { getCurrentLaunchBoard } from '@/lib/products/public-catalog';
import { readPreviousWeekLeaders } from '@/lib/products/weekly-votes';
import { DiscoveryNav } from '@/components/discovery-nav';
import { currentLaunchWeekStart, formatLaunchWeek } from '@/lib/launch-week-preview';
import {
  CompactCategoriesCard,
  DirectoryPromoCard,
  DiscoveryFeed,
  LaunchUrlForm,
  ReferenceBenefits,
  WhyLaunchSection,
} from '@/components/reference/launch-row';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata(
  'Launch your product. Get discovered.',
  'Prepare your product page for launch and future discovery. Launch your first product for free during our founding phase. Product approval is required, but feedback credits are not.',
  '/',
  true,
);

export const dynamic = 'force-dynamic';

export default async function Home(): Promise<React.JSX.Element> {
  const [{ products: found, populatedCategories }, { week, leaders }] = await Promise.all([
    getCurrentLaunchBoard(),
    readPreviousWeekLeaders(),
  ]);
  const voting = found.some(product => product.weekly_vote_count !== undefined)
    ? await (await import('@/lib/products/weekly-vote-viewer')).getWeeklyVoteViewer()
    : 'unavailable';

  return (
    <div className="wrap reference-home">
      <section className="reference-hero">
        <h1>
          Launch your product.
          {' '}
          <span>Get discovered.</span>
        </h1>
        <p>Paste your website to build a launch page. Discover what other makers are launching this week.</p>
        <LaunchUrlForm />
        <small>Your first product can launch for free once approved.</small>
      </section>

      <div className="reference-board-layout">
        <section className="home-board-column" aria-labelledby="weekly-launches-heading">
          <div className="board-title">
            <h2 id="weekly-launches-heading">This week’s launches</h2>
          </div>
          <DiscoveryNav current="/" />
          <p className="home-board-period">{formatLaunchWeek(currentLaunchWeekStart())}</p>
          <DiscoveryFeed found={found} voting={voting} />
          <Link className="board-all-link" href="/products">
            <span>Browse all products</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </section>

        <aside className="reference-rail" aria-label="Directories and launch results">
          <div className="rail-directory-promo">
            <DirectoryPromoCard />
          </div>
          {leaders.length > 0 && (
            <section className="reference-card previous-week">
              <h2><Trophy size={16} aria-hidden="true" /> Last week’s top launches</h2>
              <ol>
                {leaders.map(result => (
                  <li key={result.product_id} value={result.rank_order}>
                    <Link href={`/products/${result.slug}`}>{result.name}</Link>
                  </li>
                ))}
              </ol>
              <Link className="quiet-link" href={`/weeks/${week}`}>Full results <ArrowUpRight size={14} aria-hidden="true" /></Link>
            </section>
          )}
          <CompactCategoriesCard populated={populatedCategories} />
        </aside>
      </div>

      <div className="home-launch-guide">
        <section className="reference-how" aria-labelledby="how-it-works-heading">
          <h2 id="how-it-works-heading">How it works</h2>
          <ReferenceBenefits />
        </section>
        <WhyLaunchSection />
      </div>

      <section className="reference-closing" aria-labelledby="closing-cta-heading">
        <div className="reference-closing-copy">
          <h2 id="closing-cta-heading">Your launch starts with a product URL.</h2>
          <p>Review your draft before you book a launch.</p>
        </div>
        <div className="reference-closing-form">
          <LaunchUrlForm />
        </div>
      </section>
    </div>
  );
}
