'use client';

import Link from 'next/link';
import { workspaceHome } from '@/modules/m1-users/workspaces';
import { useAuth } from '@/shared/auth/AuthProvider';
import { buttonClasses } from '@/shared/ui/Button';

/** Hero buttons. Signed-in visitors get their workspace instead of the sign-up path. */
export function HeroActions() {
  const { user, status } = useAuth();
  // Null for administrators: they have no workspace screens yet.
  const home = status === 'signed-in' && user ? workspaceHome(user.role) : null;

  return (
    <div className="mt-8 flex flex-wrap gap-3">
      {home ? (
        <Link href={home} className={buttonClasses('primary')}>
          Go to your workspace
        </Link>
      ) : (
        <Link href="/projects" className={buttonClasses('primary')}>
          Explore land projects
        </Link>
      )}
      <a href="#how-it-works" className={buttonClasses('secondary')}>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="currentColor">
          <path d="M8 5.5v13l11-6.5z" />
        </svg>
        See how it works
      </a>
    </div>
  );
}
