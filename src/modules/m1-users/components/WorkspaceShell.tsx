'use client';

import { LogOut, Menu, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { useAuth } from '@/shared/auth/AuthProvider';
import { workspaceFor } from '../workspaces';
import { WorkspaceIcon } from './WorkspaceIcon';

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** The frame around every logged-in page: a sidebar with the role's links, and a top bar. */
export function WorkspaceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Esc closes the phone menu.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  if (!user) return null;
  const workspace = workspaceFor(user.role);
  const current = workspace.links.find((l) => isActive(pathname, l.href));

  async function onLogout() {
    setBusy(true);
    setError(null);
    try {
      await signOut();
      router.push('/login');
    } catch {
      // signOut keeps the user when the backend couldn't log them out, so say so.
      setError("Couldn't log out, please try again.");
      setBusy(false);
    }
  }

  const logo = (
    <Link href={workspace.home} aria-label="PlantTrust workspace home" className="inline-flex">
      <Image src="/brand/planttrust-wordmark-ink.svg" alt="PlantTrust" width={150} height={36} />
    </Link>
  );

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      {/* Phone top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-surface px-4 py-3 lg:hidden">
        {logo}
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-expanded={menuOpen}
          aria-controls="workspace-sidebar"
          aria-label="Open the workspace menu"
          className="inline-flex size-11 items-center justify-center rounded-control text-ink hover:bg-tint focus-visible:outline-2 focus-visible:outline-brand"
        >
          <Menu aria-hidden="true" className="size-5" />
        </button>
      </div>

      {/* Dims the page behind the phone menu; a tap closes it. */}
      {menuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-40 bg-ink/30 lg:hidden"
        />
      )}

      <aside
        id="workspace-sidebar"
        className={`${menuOpen ? 'flex' : 'hidden'} fixed inset-y-0 left-0 z-50 w-[272px] max-w-[85vw] flex-col gap-6 overflow-y-auto border-r border-border bg-surface px-4 py-6 lg:sticky lg:top-0 lg:z-auto lg:flex lg:h-screen lg:w-auto lg:max-w-none`}
      >
        <div className="flex items-center justify-between px-2">
          {logo}
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close the workspace menu"
            className="inline-flex size-10 items-center justify-center rounded-control text-muted hover:bg-tint focus-visible:outline-2 focus-visible:outline-brand lg:hidden"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        <p className="mx-2 flex items-center gap-2 rounded-control bg-tint px-3 py-2 text-label text-brand">
          <WorkspaceIcon path={workspace.icon} className="size-4" />
          {workspace.label} workspace
        </p>

        <nav aria-label="Workspace" className="flex flex-col gap-1">
          {workspace.links.map(({ label, href, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-control px-3 text-label transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                  active
                    ? 'bg-[#dcefe3] text-brand'
                    : 'font-normal text-muted hover:bg-tint hover:text-ink'
                }`}
              >
                <Icon aria-hidden="true" className="size-5 shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-border px-2 pt-4">
          <p className="text-label break-words">{user.name}</p>
          <p className="text-caption text-muted">{workspace.label}</p>
          <button
            type="button"
            onClick={onLogout}
            disabled={busy}
            className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-control border border-border px-3 text-label text-ink hover:bg-tint focus-visible:outline-2 focus-visible:outline-brand disabled:opacity-50"
          >
            <LogOut aria-hidden="true" className="size-4" />
            {busy ? 'Logging out…' : 'Log out'}
          </button>
          {error && (
            <p role="alert" className="mt-2 text-label text-red-700">
              {error}
            </p>
          )}
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        {/* Where you are */}
        <p className="hidden border-b border-border bg-surface px-8 py-3 text-label font-normal text-muted lg:block">
          Workspace <span aria-hidden="true">/</span>{' '}
          <span className="font-bold text-ink">{current?.label ?? workspace.label}</span>
        </p>
        {!user.emailVerified && pathname !== '/verify-email' && (
          <p className="border-b border-border bg-[#fff6e0] px-5 py-2.5 text-label font-normal text-ink lg:px-8">
            Please verify your email address.{' '}
            <Link
              href="/verify-email"
              className="font-bold text-brand underline underline-offset-4"
            >
              Enter your code
            </Link>
          </p>
        )}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
