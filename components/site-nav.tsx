'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CalendarClock,
  ChevronDown,
  Code2,
  Compass,
  DollarSign,
  Flame,
  FolderKanban,
  Globe,
  HelpCircle,
  LayoutDashboard,
  Layers,
  LogIn,
  Menu,
  Scale,
  Sparkles,
  Tag,
  Terminal,
  Trophy,
  UserPlus,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { AccountControls } from '@/components/auth/account-controls';
import { Logo } from '@/components/ui/logo';

const MORE_ITEMS = [
  { href: '/top', label: 'Most tested products' },
  { href: '/recent', label: 'Recently added products' },
  { href: '/weeks', label: 'Launch archives' },
  { href: '/categories', label: 'Categories' },
  { href: '/tags', label: 'Browse product tags' },
  { href: '/tech-stack', label: 'Technology and platforms' },
  { href: '/founders', label: 'Independent founders' },
  { href: '/countries', label: 'Makers around the world' },
  { href: '/compare', label: 'Compare products' },
  { href: '/directories', label: 'Launch directories' },
  { href: '/tools', label: 'Free tools' },
  { href: '/alternatives', label: 'Explore alternatives' },
  { href: '/blog', label: 'The launch notebook' },
  { href: '/research', label: 'What our sample catalog shows' },
  { href: '/directory-submission', label: 'Directory submission guide' },
  { href: '/mcp', label: 'Directory MCP' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/how-it-works', label: 'How it works' },
] as const;

const DISCOVER_DRAWER_ITEMS = [
  { href: '/', label: 'Launch board', icon: Flame },
  { href: '/products', label: 'All products', icon: Layers },
  { href: '/top', label: 'Top products', icon: Trophy },
  { href: '/recent', label: 'Recent products', icon: Sparkles },
  { href: '/upcoming', label: 'Upcoming', icon: CalendarClock },
  { href: '/weeks', label: 'Launch weeks', icon: Calendar },
  { href: '/categories', label: 'Categories', icon: FolderKanban },
  { href: '/tags', label: 'Tags', icon: Tag },
  { href: '/tech-stack', label: 'Technology', icon: Code2 },
  { href: '/founders', label: 'Founders', icon: Users },
  { href: '/countries', label: 'Countries', icon: Globe },
  { href: '/compare', label: 'Compare', icon: Scale },
] as const;

const RESOURCE_DRAWER_ITEMS = [
  { href: '/directories', label: 'Launch directories', icon: Compass },
  { href: '/tools', label: 'Free tools', icon: Wrench },
  { href: '/alternatives', label: 'Alternatives', icon: ArrowRight },
  { href: '/blog', label: 'Blog', icon: BookOpen },
  { href: '/research', label: 'Research', icon: BookOpen },
  { href: '/pricing', label: 'Pricing', icon: DollarSign },
  { href: '/how-it-works', label: 'How it works', icon: HelpCircle },
  { href: '/mcp', label: 'Directory MCP', icon: Terminal },
] as const;

function matchesSection(pathname: string, base: string): boolean {
  if (base === '/') return false;
  return pathname === base || pathname.startsWith(`${base}/`);
}

export function SiteNav({ authEnabled = false }: { authEnabled?: boolean }): React.JSX.Element {
  const pathname = usePathname() ?? '';
  const [moreOpen, setMoreOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const moreRef = useRef<HTMLDivElement>(null);
  const moreTriggerRef = useRef<HTMLButtonElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeDrawerBtnRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  const closeDrawer = useCallback((restoreFocus = false) => {
    setDrawerOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => {
        (restoreFocusRef.current ?? menuTriggerRef.current)?.focus();
      });
    }
  }, []);

  // Close menus automatically when route changes (including back/forward navigation)
  useEffect(() => {
    setMoreOpen(false);
    setDrawerOpen(false);
  }, [pathname]);

  // Desktop More dropdown dismissal (Escape + outside pointerdown)
  useEffect(() => {
    if (!moreOpen) return;
    function onPointerDown(event: PointerEvent): void {
      if (moreRef.current && !moreRef.current.contains(event.target as Node)) {
        setMoreOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMoreOpen(false);
        moreTriggerRef.current?.focus();
      }
    }
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [moreOpen]);

  // Accessible mobile drawer: scroll lock, focus move/trap, Escape, and desktop resize cleanup
  useEffect(() => {
    if (!drawerOpen) return;
    restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : menuTriggerRef.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const raf = requestAnimationFrame(() => {
      closeDrawerBtnRef.current?.focus();
    });

    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDrawer(true);
        return;
      }
      if (event.key !== 'Tab' || !drawerRef.current) return;
      const focusable = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter(el => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    const mq = window.matchMedia('(min-width: 851px)');
    function onBreakpointChange(e: MediaQueryListEvent): void {
      if (e.matches) {
        setDrawerOpen(false);
      }
    }

    document.addEventListener('keydown', onKeyDown);
    mq.addEventListener('change', onBreakpointChange);

    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
      mq.removeEventListener('change', onBreakpointChange);
    };
  }, [drawerOpen, closeDrawer]);

  const productsExact = pathname === '/products';
  const productsSection = pathname.startsWith('/products/');
  const upcomingExact = pathname === '/upcoming';
  const directoriesExact = pathname === '/submit-to-directories';
  const directoriesSection = pathname.startsWith('/directories') || pathname === '/directory-service';
  const moreSection = MORE_ITEMS.some(item => matchesSection(pathname, item.href));

  return (
    <>
      <div className="site-nav-desktop">
        <nav className="main-nav" aria-label="Main navigation">
          <Link
            href="/"
            className={`nav-link ${pathname === '/' ? 'is-active' : ''}`}
            aria-current={pathname === '/' ? 'page' : undefined}
          >
            Launch board
          </Link>
          <Link
            href="/products"
            className={`nav-link ${productsExact ? 'is-active' : productsSection ? 'is-section' : ''}`}
            aria-current={productsExact ? 'page' : undefined}
          >
            All products
          </Link>
          <Link
            href="/upcoming"
            className={`nav-link ${upcomingExact ? 'is-active' : ''}`}
            aria-current={upcomingExact ? 'page' : undefined}
          >
            Upcoming
          </Link>

          <div className="more-navigation" ref={moreRef}>
            <button
              ref={moreTriggerRef}
              type="button"
              className={`nav-link more-trigger ${moreSection ? 'is-section' : ''}`}
              aria-expanded={moreOpen}
              aria-haspopup="true"
              aria-controls="desktop-more-menu"
              onClick={() => setMoreOpen(open => !open)}
            >
              <span>More</span>
              <ChevronDown size={14} aria-hidden="true" />
            </button>
            {moreOpen && (
              <div id="desktop-more-menu" className="more-dropdown-panel" role="region" aria-label="More destinations">
                {MORE_ITEMS.map(item => {
                  const exact = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`more-dropdown-link ${exact ? 'is-active' : ''}`}
                      aria-current={exact ? 'page' : undefined}
                      onClick={() => setMoreOpen(false)}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <Link
            className={`directory-header-link ${directoriesExact ? 'is-active' : directoriesSection ? 'is-section' : ''}`}
            href="/submit-to-directories"
            aria-current={directoriesExact ? 'page' : undefined}
          >
            <Compass size={14} aria-hidden="true" />
            <span>Submit to directories</span>
          </Link>
        </nav>

        <div className="header-actions">
          <Link
            className="button button-small"
            href="/submit"
            aria-current={pathname === '/submit' ? 'page' : undefined}
          >
            Launch
          </Link>
          {authEnabled ? (
            <AccountControls variant="desktop" />
          ) : (
            <Link
              className={`sign-in-link ${pathname === '/signin' ? 'is-active' : ''}`}
              href="/signin"
              aria-current={pathname === '/signin' ? 'page' : undefined}
            >
              Sign in
            </Link>
          )}
        </div>
      </div>

      <div className="mobile-header-bar">
        {authEnabled ? (
          <AccountControls variant="mobile-bar" />
        ) : (
          <Link
            className={`mobile-bar-signin ${pathname === '/signin' ? 'is-active' : ''}`}
            href="/signin"
            aria-current={pathname === '/signin' ? 'page' : undefined}
          >
            Sign in
          </Link>
        )}
        <Link
          className="mobile-bar-launch"
          href="/submit"
          aria-current={pathname === '/submit' ? 'page' : undefined}
        >
          Launch
        </Link>
        <button
          ref={menuTriggerRef}
          type="button"
          className="mobile-menu-toggle"
          aria-label="Open navigation menu"
          aria-expanded={drawerOpen}
          aria-controls="mobile-nav-drawer"
          onClick={() => setDrawerOpen(true)}
        >
          <Menu size={20} aria-hidden="true" />
        </button>
      </div>

      {drawerOpen && (
        <>
          <div className="mobile-drawer-backdrop" aria-hidden="true" onClick={() => closeDrawer(true)} />
          <div
            ref={drawerRef}
            id="mobile-nav-drawer"
            className="mobile-drawer-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            tabIndex={-1}
          >
            <div className="mobile-drawer-head">
              <Logo />
              <button
                ref={closeDrawerBtnRef}
                type="button"
                className="mobile-drawer-close"
                aria-label="Close navigation menu"
                onClick={() => closeDrawer(true)}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <nav className="mobile-drawer-body" aria-label="Mobile navigation">
              <Link
                href="/submit-to-directories"
                className="mobile-drawer-featured"
                aria-current={directoriesExact ? 'page' : undefined}
                onClick={() => setDrawerOpen(false)}
              >
                <div className="mobile-drawer-featured-copy">
                  <strong>Submit to directories</strong>
                  <span>Automated assistant briefs &amp; directory guides</span>
                </div>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>

              <div className="mobile-drawer-group">
                <span className="mobile-drawer-group-label">Discover</span>
                {DISCOVER_DRAWER_ITEMS.map(item => {
                  const Icon = item.icon;
                  const exact = item.href === '/' ? pathname === '/' : pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`mobile-drawer-link ${exact ? 'is-active' : ''}`}
                      aria-current={exact ? 'page' : undefined}
                      onClick={() => setDrawerOpen(false)}
                    >
                      <Icon size={16} aria-hidden="true" /> {item.label}
                    </Link>
                  );
                })}
              </div>

              <div className="mobile-drawer-group">
                <span className="mobile-drawer-group-label">Resources</span>
                {RESOURCE_DRAWER_ITEMS.map(item => {
                  const Icon = item.icon;
                  const exact = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`mobile-drawer-link ${exact ? 'is-active' : ''}`}
                      aria-current={exact ? 'page' : undefined}
                      onClick={() => setDrawerOpen(false)}
                    >
                      <Icon size={16} aria-hidden="true" /> {item.label}
                    </Link>
                  );
                })}
              </div>

              <div className="mobile-drawer-group">
                <span className="mobile-drawer-group-label">Account</span>
                {authEnabled ? (
                  <AccountControls variant="mobile-drawer" onNavigate={() => setDrawerOpen(false)} />
                ) : (
                  <>
                    <Link
                      href="/signin"
                      className={`mobile-drawer-link ${pathname === '/signin' ? 'is-active' : ''}`}
                      aria-current={pathname === '/signin' ? 'page' : undefined}
                      onClick={() => setDrawerOpen(false)}
                    >
                      <LogIn size={16} aria-hidden="true" /> Sign in
                    </Link>
                    <Link
                      href="/signup"
                      className={`mobile-drawer-link ${pathname === '/signup' ? 'is-active' : ''}`}
                      aria-current={pathname === '/signup' ? 'page' : undefined}
                      onClick={() => setDrawerOpen(false)}
                    >
                      <UserPlus size={16} aria-hidden="true" /> Create account
                    </Link>
                    <Link
                      href="/dashboard"
                      className={`mobile-drawer-link ${pathname === '/dashboard' ? 'is-active' : ''}`}
                      aria-current={pathname === '/dashboard' ? 'page' : undefined}
                      onClick={() => setDrawerOpen(false)}
                    >
                      <LayoutDashboard size={16} aria-hidden="true" /> Dashboard
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        </>
      )}
    </>
  );
}
