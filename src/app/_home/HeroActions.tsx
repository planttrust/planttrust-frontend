'use client';

import Link from 'next/link';
import { workspaceFor } from '@/modules/m1-users/workspaces';
import { useAuth } from '@/shared/auth/AuthProvider';
import { buttonClasses } from '@/shared/ui/Button';

// Outline button for the dark hero: white border and text.
const outlineOnDark =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-control border border-surface/40 px-4 py-3 text-control font-bold text-surface transition-colors hover:bg-surface/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface';

/** Hero buttons. Signed-in visitors get their workspace instead of the sign-up path. */
export function HeroActions() {
  const { user, status } = useAuth();

  return (
    <div className="mt-8 flex flex-wrap gap-3">
      {status === 'signed-in' && user ? (
        <Link href={workspaceFor(user.role).home} className={buttonClasses('secondary')}>
          Go to your workspace
        </Link>
      ) : (
        <Link href="/projects" className={buttonClasses('secondary')}>
          Explore land projects
        </Link>
      )}
      <a href="#how-it-works" className={outlineOnDark}>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="currentColor">
          <path d="M8 5.5v13l11-6.5z" />
        </svg>
        See how it works
      </a>
    </div>
  );
}
