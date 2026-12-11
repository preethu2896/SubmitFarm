import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatLaunchWeek } from '@/lib/launch-week-preview';
import { readArchivedLaunchWeek } from '@/lib/products/weekly-votes';
import { pageMetadata } from '@/lib/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ week: string }> }) {
  const { week } = await params;
  return pageMetadata('Weekly launch results', 'Final launch rankings and vote totals.', `/weeks/${encodeURIComponent(week)}`);
}

export default async function WeekResultsPage({ params }: { params: Promise<{ week: string }> }): Promise<React.JSX.Element> {
  const { week } = await params;
  const results = await readArchivedLaunchWeek(week);
  if (!results) notFound();
  return <div className="wrap page-section">
    <header className="page-heading">
      <Link className="quiet-link" href="/weeks">Launch archives</Link>
      <h1>{formatLaunchWeek(week)}</h1>
      <p>Voting closed. Final results are shown below.</p>
    </header>
    {results.length ? <ol className="feature-list">
      {results.map(row => <li key={row.product_id} value={row.rank_order}>
        <Link href={`/products/${row.slug}`}>{row.name}</Link> · {row.vote_count} {row.vote_count === 1 ? 'vote' : 'votes'}
      </li>)}
    </ol> : <p>No public results for this week.</p>}
  </div>;
}
