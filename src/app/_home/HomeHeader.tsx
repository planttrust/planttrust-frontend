'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { workspaceHome } from '@/modules/m1-users/workspaces';
import { useAuth } from '@/shared/auth/AuthProvider';

const LINKS = [
  { id: 'projects', label: 'Explore projects' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'platform', label: 'The platform' },
] as const;

// Round pill shapes used across the bar (44px tall, so they're easy to tap).
// No display class here, so `hidden` and the screen-size classes can decide it at each use.
const pill =
  'min-h-11 items-center rounded-full px-4 text-label transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';
// Quiet pill: grey text, light green when hovered or when it's the section on screen.
const navPill = `${pill} text-muted hover:bg-tint hover:text-ink aria-[current=location]:bg-tint aria-[current=location]:text-brand`;
// Solid green pill for the one main action.
const solidPill = `${pill} bg-brand px-5 font-bold text-surface hover:bg-brand/90`;

export function HomeHeader() {
  const { user, status } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  // Shadow under the bar once the page has scrolled.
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
      if (e.key === 'Escape') {
        setMenuOpen(false);
        // Keyboard users carry on from the button that opened the menu.
        menuButton.current?.focus();
      }
    };
    const wide = window.matchMedia('(min-width: 1024px)');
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
  // Null for administrators: they have no workspace screens yet, so there's no link to show.
  const home = signedIn ? workspaceHome(user.role) : null;

  return (
    <header
      className={`sticky top-0 z-40 border-b border-border bg-surface transition-shadow ${
        scrolled ? 'shadow-[0_6px_20px_#153e2b14]' : ''
      }`}
    >
      <div>
        <div className="mx-auto flex h-16 w-full max-w-[1320px] items-center gap-3 px-5 md:px-12">
          {/* The logo side and the button side take equal shares of the spare width, so the wide
              nav stays centred and doesn't move when the sign-in buttons appear after loading. */}
          <div className="flex flex-1 basis-0">
            <Link href="/" aria-label="PlantTrust home" className="shrink-0">
              <Image
                src="/brand/planttrust-wordmark-ink.svg"
                alt="PlantTrust"
                width={220}
                height={48}
                className="h-auto w-[130px]"
                priority
              />
            </Link>
          </div>

          <nav aria-label="Main" className="mx-auto hidden gap-1 lg:flex">
            {LINKS.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={active === id ? 'location' : undefined}
                className={`inline-flex ${navPill}`}
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="flex flex-1 basis-0 items-center justify-end gap-1">
            {signedIn
              ? home && (
                  <Link href={home} className={`hidden md:inline-flex ${solidPill}`}>
                    Go to your workspace
                  </Link>
                )
              : status === 'signed-out' && (
                  <>
                    <Link href="/register" className={`hidden lg:inline-flex ${navPill}`}>
                      Create an account
                    </Link>
                    <Link href="/login" className={`inline-flex ${solidPill}`}>
                      Sign in
                    </Link>
                  </>
                )}
            <button
              ref={menuButton}
              type="button"
              aria-expanded={menuOpen}
              aria-controls="home-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((open) => !open)}
              className={`inline-flex lg:hidden ${pill} w-11 justify-center px-0 text-ink hover:bg-tint`}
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
          <div id="home-menu" className="border-t border-border px-3 pt-2 pb-3 lg:hidden">
            <nav aria-label="Main" className="flex flex-col">
              {LINKS.map(({ id, label }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  aria-current={active === id ? 'location' : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`flex ${navPill} rounded-[14px]`}
                >
                  {label}
                </a>
              ))}
            </nav>
            <div className="mt-2 border-t border-border pt-3">
              {signedIn ? (
                home && (
                  <Link href={home} className={`flex ${solidPill} w-full justify-center`}>
                    Go to your workspace
                  </Link>
                )
              ) : (
                <Link
                  href="/register"
                  className={`flex ${pill} w-full justify-center border border-border text-ink hover:bg-tint`}
                >
                  Create an account
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
