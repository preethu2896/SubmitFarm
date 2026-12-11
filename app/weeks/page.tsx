import Link from 'next/link';
import { formatLaunchWeek } from '@/lib/launch-week-preview';
import { readClosedLaunchWeeks } from '@/lib/products/weekly-votes';
import { pageMetadata } from '@/lib/site';
import { DiscoveryNav } from '@/components/discovery-nav';

export const metadata = pageMetadata('Launch archives', 'Final weekly launch rankings on SubmitFarm.', '/weeks');
export const dynamic = 'force-dynamic';

export default async function WeeksPage(): Promise<React.JSX.Element> {
  const weeks = await readClosedLaunchWeeks();
  return <div className="wrap page-section discovery-page">
    <header className="page-heading"><h1>Launch archives</h1><p>Final rankings from completed launch weeks.</p></header>
    <DiscoveryNav current="/weeks" />
    {weeks?.length ? <ul className="archive-list">
      {weeks.map(week => <li key={week}><Link href={`/weeks/${week}`}>{formatLaunchWeek(week)} <span>View results</span></Link></li>)}
    </ul> : <p>{weeks ? 'No launch weeks have closed yet.' : 'Launch archives are currently unavailable.'}</p>}
  </div>;
}
