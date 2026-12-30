'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';
import { useAuth } from '@/shared/auth/AuthProvider';
import type { Role } from '@/shared/auth/session';
import { buttonClasses } from '@/shared/ui/Button';
import { workspaceFor, workspaceHome } from '../workspaces';
import { WorkspaceShell } from './WorkspaceShell';

interface Props {
  /** Who may see the page. Leave out to allow any logged-in user. */
  roles?: Role[];
  children: ReactNode;
}

/**
 * Route guard for logged-in pages (M1). Wrap a page's content:
 *   <RequireRole roles={['regulator']}>…</RequireRole>
 * Not logged in → /login?next=<this page>, so login comes back here. Wrong role → a message and a link to the user's own workspace.
 * This only hides screens; the backend still checks every request.
 */
export function RequireRole({ roles, children }: Props) {
  const router = useRouter();
  const { user, status } = useAuth();
  // Logging out from this page also makes status 'signed-out'; then don't send ?next=, or the next
  // person to log in would land on this page.
  const wasSignedIn = useRef(false);

  useEffect(() => {
    if (status === 'signed-in') wasSignedIn.current = true;
    if (status !== 'signed-out') return;
    if (wasSignedIn.current) router.replace('/login');
    else {
      const here = window.location.pathname + window.location.search;
      router.replace(`/login?next=${encodeURIComponent(here)}`);
    }
  }, [status, router]);

  if (status !== 'signed-in' || !user) {
    return (
      <p role="status" className="mx-auto w-full max-w-3xl px-6 py-16 text-muted">
        Checking your session…
      </p>
    );
  }

  if (roles && !roles.includes(user.role)) {
    const allowed = roles.map((r) => workspaceFor(r).label.toLowerCase()).join(' or ');
    const own = workspaceFor(user.role);
    const home = workspaceHome(user.role);
    return (
      <WorkspaceShell>
        <main className="mx-auto flex w-full max-w-3xl flex-col items-start gap-4 px-6 py-16">
          <h1 className="text-title">This page is for {allowed} accounts</h1>
          <p className="text-muted">
            You&apos;re logged in to the {own.label.toLowerCase()} workspace.
          </p>
          {home && (
            <Link href={home} className={buttonClasses('primary')}>
              Go to your workspace
            </Link>
          )}
        </main>
      </WorkspaceShell>
    );
  }

  return <WorkspaceShell>{children}</WorkspaceShell>;
}
