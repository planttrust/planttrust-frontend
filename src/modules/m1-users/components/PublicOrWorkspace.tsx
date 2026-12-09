'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useAuth } from '@/shared/auth/AuthProvider';
import { buttonClasses } from '@/shared/ui/Button';
import { WorkspaceShell } from './WorkspaceShell';

/** For pages anyone may see, like /projects: inside the workspace when signed in, with a simple top bar when not. */
export function PublicOrWorkspace({ children }: { children: ReactNode }) {
  const { user, status } = useAuth();
  if (status === 'signed-in' && user) return <WorkspaceShell>{children}</WorkspaceShell>;

  return (
    <>
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between gap-4 px-5 py-3 md:px-12">
          <Link href="/" aria-label="PlantTrust home" className="inline-flex">
            <Image
              src="/brand/planttrust-wordmark-ink.svg"
              alt="PlantTrust"
              width={150}
              height={36}
            />
          </Link>
          {/* Buttons wait until we know the visitor isn't signed in, so they don't flash. */}
          {status === 'signed-out' && (
            <div className="flex items-center gap-2">
              <span className="hidden sm:block">
                <Link href="/register" className={`${buttonClasses('secondary')} min-h-10 py-2`}>
                  Create an account
                </Link>
              </span>
              <Link href="/login" className={`${buttonClasses('primary')} min-h-10 py-2`}>
                Sign in
              </Link>
            </div>
          )}
        </div>
      </header>
      {children}
    </>
  );
}
