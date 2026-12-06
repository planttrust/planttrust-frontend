'use client';

import Image from 'next/image';
import Link from 'next/link';
import { workspaceFor } from '@/modules/m1-users/workspaces';
import { useAuth } from '@/shared/auth/AuthProvider';
import { buttonClasses } from '@/shared/ui/Button';

export function HomeHeader() {
  const { user, status } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface">
      <div className="mx-auto flex w-full max-w-[1320px] items-center gap-6 px-5 py-4 md:px-12">
        <Link href="/" aria-label="PlantTrust home" className="shrink-0">
          <Image
            src="/brand/planttrust-wordmark-ink.svg"
            alt="PlantTrust"
            width={220}
            height={48}
            className="h-auto w-[140px] sm:w-[190px]"
            priority
          />
        </Link>
        <nav aria-label="Main" className="mx-auto hidden gap-6 md:flex">
          <a href="#how-it-works" className={`${buttonClasses('navigation')} min-w-[180px]`}>
            How it works
          </a>
          <a href="#platform" className={`${buttonClasses('navigation')} min-w-[180px]`}>
            The platform
          </a>
        </nav>
        <div className="ml-auto flex items-center gap-3 md:ml-0">
          {status === 'signed-in' && user ? (
            <Link href={workspaceFor(user.role).home} className={buttonClasses('primary')}>
              Go to your workspace
            </Link>
          ) : status === 'signed-out' ? (
            <>
              <Link href="/login" className={`${buttonClasses('secondary')} px-6`}>
                Sign in
              </Link>
              <Link href="/register" className={`${buttonClasses('primary')} max-sm:hidden`}>
                Create an account
              </Link>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}
