import Link from 'next/link';
import { ArrowUpRight, Compass, FileText, MessageSquare, Search } from 'lucide-react';
import { ProductLogo } from '@/components/product-card';
import { LaunchUrlForm } from '@/components/launch-url-form';
import { MedalBadge } from '@/components/ui/medal';
import { PremiumCrownIcon } from '@/components/ui/premium-crown';
import type { Product } from '@/types/product';
import { getCategory, type PopulatedCategory } from '@/lib/catalog';
import { directoryPreview } from '@/lib/directories/catalog';
import { WeeklyVote } from '@/components/reference/weekly-vote';
import type { WeeklyVoteMode } from '@/lib/products/weekly-votes';

export { LaunchUrlForm };

const HOW_IT_WORKS_STEPS = [
  {
    num: '01',
    title: 'Prepare your product',
    text: 'Paste your website, review the extracted information and prepare your product page.',
  },
  {
    num: '02',
    title: 'Submit for review',
    text: 'Complete your product details and submit them for moderation. During the founding phase, no feedback credits are required.',
  },
  {
    num: '03',
    title: 'Get ready to launch',
    text: 'Once your launch is approved and booked, your product goes live when its week starts.',
  },
] as const;

const WHY_LAUNCH_BENEFITS = [
  {
    icon: FileText,
    title: 'A permanent product page',
    text: 'Give your product a dedicated home with clear information and a concise Markdown representation.',
  },
  {
    icon: MessageSquare,
    title: 'Useful feedback',
    text: 'Prepare to learn from other makers through SubmitFarm’s planned feedback system.',
  },
  {
    icon: Search,
    title: 'Search-friendly discovery',
    text: 'Structured product information designed to support discovery by people and AI assistants.',
  },
  {
    icon: Compass,
    title: 'Directory automation',
    text: 'Explore directories and prepare submissions using the directory catalog and MCP integration.',
  },
] as const;

export function LaunchRow({ product, voteMode = 'unavailable', showSponsorship = true }: { product: Product; voteMode?: WeeklyVoteMode; showSponsorship?: boolean }): React.JSX.Element {
  const isSponsored = showSponsorship && Boolean(product.is_sponsored);
  const showCrown = Boolean(product.is_premium || isSponsored);
  const weeklyRank = product.weekly_rank === 1 || product.weekly_rank === 2 || product.weekly_rank === 3 ? product.weekly_rank : null;
  return (
    <article className={`launch-row product-card${isSponsored ? ' is-sponsored' : ''}`}>
      {product.weekly_rank != null && (
        <span className="launch-rank" aria-label={`Rank ${product.weekly_rank}`}>
          {weeklyRank ? <MedalBadge rank={weeklyRank} size={24} /> : product.weekly_rank}
        </span>
      )}
      <ProductLogo product={product} />
      <div className="launch-row-copy">
        <h3 className={showCrown ? 'launch-row-heading' : undefined}>
          <Link href={`/products/${product.slug}`}>{product.name}</Link>
          {showCrown && <PremiumCrownIcon size={16} />}
        </h3>
        <p>{product.tagline}</p>
        <div>
          {product.categories.map(c => (
            <Link href={`/categories/${c}`} key={c}>
              {getCategory(c)?.name}
            </Link>
          ))}
          <span>{product.pricing}</span>
          {product.is_sample ? (
            <span>
              <MessageSquare size={11} aria-hidden="true" />
              Sample
            </span>
          ) : (
            <span>{product.platform}</span>
          )}
          {isSponsored && <span className="sponsored-tag">Sponsored</span>}
        </div>
      </div>
      <Link href={`/products/${product.slug}`} className="row-open" aria-label={`Open ${product.name}`}>
        <ArrowUpRight size={17} aria-hidden="true" />
      </Link>
      {product.weekly_vote_count === undefined ? <Link href={`/products/${product.slug}#test-drive`} className="test-count">
        <strong>{product.completed_test_count}</strong>
        <span>tests</span>
      </Link> : <WeeklyVote productId={product.id} name={product.name} voteCount={product.weekly_vote_count} mode={voteMode} />}
    </article>
  );
}

export function DirectoryPromoCard({ headingLevel = 'h2' }: { headingLevel?: 'h2' | 'h3' }): React.JSX.Element {
  const Heading = headingLevel;
  return (
    <div className="directory-promo-card">
      <Heading>Get discovered beyond SubmitFarm</Heading>
      <p>Browse places to list your product.</p>
      <ul className="home-directory-list">
        {directoryPreview.map(directory => (
          <li key={directory.id}>
            <Link href={`/directories/${directory.id}`}>
              {directory.name}<ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="directory-promo-actions">
        <Link href="/directories" className="button button-small">
          Explore directories
        </Link>
        <Link href="/mcp" className="button button-small button-secondary">
          Directory MCP
        </Link>
      </div>
    </div>
  );
}

export function CompactCategoriesCard({
  populated,
}: {
  populated: readonly PopulatedCategory[];
}): React.JSX.Element {
  return (
    <div className="rail-categories-card">
      <h2>Categories</h2>
      {populated.length > 0 ? (
        <div className="rail-categories-list">
          {populated.map(({ category, count }) => (
            <Link className="rail-category" key={category.slug} href={`/categories/${category.slug}`}>
              <span>{category.name}</span>
              <small>{count}</small>
            </Link>
          ))}
        </div>
      ) : (
        <p className="rail-categories-empty">No populated categories are available right now.</p>
      )}
      <Link href="/categories" className="rail-all-categories">
        <span>View all categories</span>
        <ArrowUpRight size={14} aria-hidden="true" />
      </Link>
    </div>
  );
}

/** Places inline mobile directory promo once: after first 5 products, after fewer products, or after empty state. */
export function DiscoveryFeed({ found, voting = 'unavailable' }: {
  found: readonly Product[];
  voting?: 'guest' | 'unavailable' | Record<string, WeeklyVoteMode>;
}): React.JSX.Element {
  const initialProducts = found.slice(0, 5);
  const remainingProducts = found.slice(5);

  if (found.length === 0) {
    return (
      <div className="launch-feed-group">
        <div className="reference-empty home-empty-board">
          <h3>No launches this week yet.</h3>
          <p>Prepare your product URL above or explore all categories and directories.</p>
        </div>
        <div className="home-inline-promo">
          <DirectoryPromoCard headingLevel="h3" />
        </div>
      </div>
    );
  }

  return (
    <div className="launch-feed-group">
      <div className="launch-feed">
        {initialProducts.map(product => (
          <LaunchRow key={product.id} product={product} showSponsorship={false} voteMode={typeof voting === 'string' ? voting : voting[product.id]} />
        ))}
      </div>
      <div className="home-inline-promo">
        <DirectoryPromoCard headingLevel="h3" />
      </div>
      {remainingProducts.length > 0 && (
        <div className="launch-feed launch-feed-tail">
          {remainingProducts.map(product => (
            <LaunchRow key={product.id} product={product} showSponsorship={false} voteMode={typeof voting === 'string' ? voting : voting[product.id]} />
          ))}
        </div>
      )}
    </div>
  );
}

export function ReferenceBenefits(): React.JSX.Element {
  return (
    <div className="reference-benefits">
      {HOW_IT_WORKS_STEPS.map(step => (
        <div className="how-step-card" key={step.num}>
          <span className="how-step-num" aria-hidden="true">
            {step.num}
          </span>
          <h3>{step.title}</h3>
          <p>{step.text}</p>
        </div>
      ))}
    </div>
  );
}

export function WhyLaunchSection(): React.JSX.Element {
  return (
    <section className="why-launch-section" aria-labelledby="why-launch-heading">
      <div className="why-launch-head">
        <h2 id="why-launch-heading">Why launch on SubmitFarm?</h2>
      </div>
      <div className="why-launch-grid">
        {WHY_LAUNCH_BENEFITS.map(item => {
          const Icon = item.icon;
          return (
            <article className="why-launch-card" key={item.title}>
              <span className="why-launch-icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
