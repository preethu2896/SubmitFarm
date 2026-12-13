import Link from 'next/link';

const destinations = [
  ['/products', 'Products'],
  ['/top', 'Top'],
  ['/recent', 'Recent'],
  ['/upcoming', 'Upcoming'],
  ['/weeks', 'Weeks'],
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
