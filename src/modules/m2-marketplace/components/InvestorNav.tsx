'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bot, LayoutDashboard, type LucideIcon } from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

// Only pages that exist. Add My investments, Secondary market, etc. when those pages are built.
const navigation: NavItem[] = [
  { label: 'Explore projects', href: '/projects', icon: LayoutDashboard },
  { label: 'Assistant', href: '/assistant', icon: Bot },
];

function isActive(pathname: string | null, href: string) {
  return pathname !== null && (pathname === href || pathname.startsWith(`${href}/`));
}

function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Investor" className="flex gap-2 overflow-x-auto p-4 md:flex-1 md:flex-col">
      {navigation.map(({ label, href, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
              active
                ? 'bg-white/15 font-bold text-white'
                : 'text-white/70 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Icon size={19} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function ActiveNavLinks() {
  return <NavLinks pathname={usePathname()} />;
}

/**
 * Sidebar links with the current page highlighted. usePathname() suspends while prerendering
 * pages with a dynamic param (e.g. /projects/[projectId]), so the links render without a
 * highlight until the pathname is known.
 */
export function InvestorNav() {
  return (
    <Suspense fallback={<NavLinks pathname={null} />}>
      <ActiveNavLinks />
    </Suspense>
  );
}
