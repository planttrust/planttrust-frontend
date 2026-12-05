'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { useAuth } from '@/shared/auth/AuthProvider';
import type { Role } from '@/shared/auth/session';
import { buttonClasses } from '@/shared/ui/Button';
import { workspaceFor } from '../workspaces';
import { WorkspaceHeader } from './WorkspaceHeader';

interface Props {
  /** Who may see the page. Leave out to allow any logged-in user. */
  roles?: Role[];
  children: ReactNode;
}

/**
 * Route guard for logged-in pages (M1). Wrap a page's content:
 *   <RequireRole roles={['regulator']}>…</RequireRole>
 * Not logged in → /login. Wrong role → a message and a link to the user's own workspace.
 * This only hides screens; the backend still checks every request.
 */
export function RequireRole({ roles, children }: Props) {
  const router = useRouter();
  const { user, status } = useAuth();

  useEffect(() => {
    if (status === 'signed-out') router.replace('/login');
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
    return (
      <>
        <WorkspaceHeader />
        <main className="mx-auto flex w-full max-w-3xl flex-col items-start gap-4 px-6 py-16">
          <h1 className="text-title">This page is for {allowed} accounts</h1>
          <p className="text-muted">
            You&apos;re logged in to the {own.label.toLowerCase()} workspace.
          </p>
          <Link href={own.home} className={buttonClasses('primary')}>
            Go to your workspace
          </Link>
        </main>
      </>
    );
  }

  return (
    <>
      <WorkspaceHeader />
      {children}
    </>
  );
}
