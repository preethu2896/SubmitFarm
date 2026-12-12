import '@fontsource-variable/geist/wght.css';
import '@fontsource-variable/newsreader/standard.css';
import Link from 'next/link';
import { ArrowUpRight, ChevronDown, Trophy } from 'lucide-react';
import { getCurrentLaunchBoard, getGenuineHomepageCatalog } from '@/lib/products/public-catalog';
import { parseFilters } from '@/lib/catalog';
import { readAllTimeLaunchVotes, readPreviousWeekLeaders } from '@/lib/products/weekly-votes';
import { BoardVotingCountdown } from '@/components/reference/board-voting-countdown';
import { currentLaunchWeekStart } from '@/lib/launch-week-preview';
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

export default async function Home({ searchParams }: { searchParams: Promise<{ view?: string | string[] }> }): Promise<React.JSX.Element> {
  const allTime = (await searchParams).view === 'all';
  const now = new Date();
  const currentWeek = currentLaunchWeekStart(now);
  const [{ products: found, populatedCategories }, { week, leaders }, allTimeResults] = await Promise.all([
    allTime ? getGenuineHomepageCatalog(parseFilters({})) : getCurrentLaunchBoard(currentWeek),
    readPreviousWeekLeaders(now),
    allTime ? readAllTimeLaunchVotes(currentWeek) : null,
  ]);
  const hasVoting = found.some(product => product.weekly_vote_count !== undefined);
  const hasBoardEntries = allTime ? Boolean(allTimeResults?.length) : found.length > 0;
  const voting = !allTime && hasVoting
    ? await (await import('@/lib/products/weekly-vote-viewer')).getWeeklyVoteViewer()
    : 'unavailable';

  return (
    <div className="wrap reference-home">
      <section className="reference-hero" aria-labelledby="launch-hero-heading">
        <h1 id="launch-hero-heading">
          Launch your product.
          {' '}
          <span>Get discovered.</span>
        </h1>
        <div className="home-hero-entry">
          <p>Paste your website to build a launch page.</p>
          <LaunchUrlForm />
          <small>Your first product can launch for free once approved.</small>
        </div>
      </section>

      <div className="reference-board-layout">
        <section className="home-board-column" aria-labelledby="weekly-launches-heading">
          <div className="board-title">
            <h2 id="weekly-launches-heading">{allTime ? 'All-time launch rankings' : 'This week’s launches'}</h2>
            <nav className="board-view-switch" aria-label="Product discovery">
              <details className="board-week-menu">
                <summary className={!allTime ? 'is-current' : undefined}>This week <ChevronDown size={14} aria-hidden="true" /></summary>
                <div className="board-week-links">
                  <Link href="/" aria-current={!allTime ? 'page' : undefined}>This week’s launches</Link>
                  <Link href="/upcoming">Upcoming launches</Link>
                  <Link href="/weeks">Launch archives</Link>
                </div>
              </details>
              <Link href="/?view=all" aria-current={allTime ? 'page' : undefined}>All time</Link>
            </nav>
          </div>
          {allTime ? (
            <>
              <p className="home-board-period">Ranked by votes from this week and completed launch weeks.</p>
              {allTimeResults?.length ? (
                <ol className="board-all-time">
                  {allTimeResults.map(result => (
                    <li key={result.product_id} value={result.rank_order}>
                      <span aria-hidden="true">{result.rank_order}</span>
                      <Link href={`/products/${result.slug}`}>{result.name}</Link>
                      <strong>{result.vote_count} {result.vote_count === 1 ? 'vote' : 'votes'}</strong>
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="reference-empty home-empty-board">
                  <h3>{allTimeResults ? 'No ranked launches yet.' : 'All-time rankings are currently unavailable.'}</h3>
                  <Link className="board-all-link" href="/products">Browse all products <ArrowUpRight size={16} aria-hidden="true" /></Link>
                </div>
              )}
            </>
          ) : (
            <>
              <BoardVotingCountdown week={currentWeek} hasVoting={hasVoting} serverNow={now.getTime()} />
              <DiscoveryFeed found={found} voting={voting} />
            </>
          )}
          {hasBoardEntries && (
            <Link className="board-all-link" href="/products">Browse all products <ArrowUpRight size={16} aria-hidden="true" /></Link>
          )}
        </section>

        <aside className="reference-rail" aria-label="Directories and launch results">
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
          {populatedCategories.length > 0 && <CompactCategoriesCard populated={populatedCategories} />}
          <DirectoryPromoCard />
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
