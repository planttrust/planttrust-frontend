'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { workspaceFor } from '@/modules/m1-users/workspaces';
import { useAuth } from '@/shared/auth/AuthProvider';
import { buttonClasses } from '@/shared/ui/Button';

const LINKS = [
  { id: 'projects', label: 'Explore projects' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'platform', label: 'The platform' },
] as const;

// Green outline + tint on the button for the section that's on screen.
const activeClasses =
  'aria-[current=location]:border-brand aria-[current=location]:bg-tint aria-[current=location]:text-brand';

export function HomeHeader() {
  const { user, status } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  // Smaller bar with a shadow once the page has scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Which section is in the middle of the screen.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = e.target.id;
          setActive((prev) => (e.isIntersecting ? id : prev === id ? null : prev));
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    for (const { id } of LINKS) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  // Phone menu: close on Esc, and when the window gets wide enough for the full nav.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const wide = window.matchMedia('(min-width: 768px)');
    const onWide = () => {
      if (wide.matches) setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [menuOpen]);

  const signedIn = status === 'signed-in' && user;
  const workspaceLink = signedIn ? (
    <Link href={workspaceFor(user.role).home} className={buttonClasses('primary')}>
      Go to your workspace
    </Link>
  ) : null;

  return (
    <>
      <p className="hidden bg-tint px-5 py-1.5 text-center text-caption font-bold tracking-[1.5px] text-brand sm:block">
        LAND INVESTMENT, WITH A RECORD YOU CAN FOLLOW.
      </p>
      <header
        className={`sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur transition-shadow ${
          scrolled ? 'shadow-[0_6px_24px_#153e2b14]' : ''
        }`}
      >
        <div
          className={`mx-auto flex w-full max-w-[1320px] items-center gap-6 px-5 transition-[padding] md:px-12 ${
            scrolled ? 'py-2.5' : 'py-4'
          }`}
        >
          <Link href="/" aria-label="PlantTrust home" className="shrink-0">
            <Image
              src="/brand/planttrust-wordmark-ink.svg"
              alt="PlantTrust"
              width={220}
              height={48}
              className={`h-auto transition-[width] ${
                scrolled ? 'w-[120px] sm:w-[150px]' : 'w-[130px] sm:w-[170px]'
              }`}
              priority
            />
          </Link>

          <nav aria-label="Main" className="mx-auto hidden gap-3 md:flex">
            {LINKS.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={active === id ? 'location' : undefined}
                className={`${buttonClasses('navigation')} ${activeClasses}`}
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 md:ml-0">
            {/* Wide screens: full account buttons */}
            <div className="hidden items-center gap-2 md:flex">
              {signedIn
                ? workspaceLink
                : status === 'signed-out' && (
                    <>
                      <Link href="/register" className={buttonClasses('secondary')}>
                        Create an account
                      </Link>
                      <Link href="/login" className={buttonClasses('primary')}>
                        Sign in
                      </Link>
                    </>
                  )}
            </div>
            {/* Phones: Sign in stays visible, everything else is in the menu */}
            {status === 'signed-out' && (
              <Link href="/login" className={`${buttonClasses('primary')} md:hidden`}>
                Sign in
              </Link>
            )}
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="home-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((open) => !open)}
              className={`${buttonClasses('secondary')} w-12 px-0 md:hidden`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                {menuOpen ? (
                  <path d="M6 6l12 12M18 6L6 18" />
                ) : (
                  <path d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {menuOpen && (
          <div
            id="home-menu"
            className="border-t border-border bg-surface px-5 pt-3 pb-5 md:hidden"
          >
            <nav aria-label="Main" className="flex flex-col">
              {LINKS.map(({ id, label }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-control px-3 py-3 text-label hover:bg-tint"
                >
                  {label}
                </a>
              ))}
            </nav>
            <div className="mt-3 border-t border-border pt-4">
              {signedIn ? (
                workspaceLink
              ) : (
                <Link href="/register" className={`${buttonClasses('secondary')} w-full`}>
                  Create an account
                </Link>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
