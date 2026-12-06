'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, Sun, Inbox, Flag, SlidersHorizontal, ArrowUpRight, CircleHelp } from 'lucide-react';
const links = [
  { href: '/today', label: 'Today', icon: Sun },
  { href: '/products', label: 'Discover', icon: Compass },
  { href: '/dashboard/inbox', label: 'Inbox', icon: Inbox },
  { href: '/dashboard', label: 'My launch', icon: Flag },
  { href: '/dashboard/profile', label: 'My interests', icon: SlidersHorizontal },
];
export function ScoutNavigation(): React.JSX.Element {
  const path = usePathname();
  return <aside className="scout-sidebar"><nav aria-label="Your discovery space">{links.map(item => {
    const active = item.href === '/today' ? path === '/' || path === '/today' || path.startsWith('/test-drive/') : item.href === '/dashboard' ? path === '/dashboard' || path === '/submit' : path === item.href || (item.href === '/products' && path.startsWith('/products/'));
    const Icon = item.icon;
    return <Link key={item.href} href={item.href} aria-current={active ? 'page' : undefined} className={active ? 'current' : ''}><Icon size={20} strokeWidth={1.8} /><span>{item.label}</span></Link>;
  })}</nav><div className="sidebar-foot"><p>Give a little feedback.<br />Find your next favorite.</p><Link href="/how-it-works"><CircleHelp size={16} />How it works <ArrowUpRight size={13} /></Link></div></aside>;
}
