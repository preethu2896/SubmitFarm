'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Mail, Rocket, User } from 'lucide-react';

const destinations = [
  { href: '/dashboard', label: 'Your launches', icon: LayoutDashboard },
  { href: '/submit', label: 'New launch', icon: Rocket },
  { href: '/dashboard/profile', label: 'Maker profile', icon: User },
  { href: '/dashboard/inbox', label: 'Inbox', icon: Mail },
];

export function DashboardNav(): React.JSX.Element {
  const pathname = usePathname();
  return (
    <nav className="dashboard-nav" aria-label="Workspace">
      {destinations.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}>
          <Icon size={17} aria-hidden="true" /> {label}
        </Link>
      ))}
    </nav>
  );
}
