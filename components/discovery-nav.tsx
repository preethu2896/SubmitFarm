import Link from 'next/link';

const destinations = [
  ['/', 'This week'],
  ['/products', 'All products'],
  ['/recent', 'Recent'],
  ['/top', 'Most tested'],
  ['/upcoming', 'Upcoming'],
  ['/weeks', 'Archives'],
] as const;

export function DiscoveryNav({ current }: { current: string }): React.JSX.Element {
  return (
    <nav className="discovery-nav" aria-label="Product discovery">
      {destinations.map(([href, label]) => (
        <Link key={href} href={href} aria-current={current === href ? 'page' : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
