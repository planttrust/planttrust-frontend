'use client';

import Image from 'next/image';
import Link from 'next/link';
import { workspaceFor } from '@/modules/m1-users/workspaces';
import { useAuth } from '@/shared/auth/AuthProvider';
import { buttonClasses } from '@/shared/ui/Button';

export function HomeHeader() {
  const { user, status } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[1320px] items-center gap-6 px-5 py-4 md:px-12">
        <Link href="/" aria-label="PlantTrust home" className="shrink-0">
          <Image
            src="/brand/planttrust-wordmark-ink.svg"
            alt="PlantTrust"
            width={220}
            height={48}
            className="h-auto w-[130px] sm:w-[170px]"
            priority
          />
        </Link>
        <nav aria-label="Main" className="hidden gap-6 text-label md:flex">
          <a href="#projects">Projects</a>
          <a href="#how-it-works">How it works</a>
          <a href="#platform">The platform</a>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {status === 'signed-in' && user ? (
            <Link href={workspaceFor(user.role).home} className={buttonClasses('primary')}>
              Go to your workspace
            </Link>
          ) : status === 'signed-out' ? (
            <>
              <Link href="/login" className={buttonClasses('secondary')}>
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
