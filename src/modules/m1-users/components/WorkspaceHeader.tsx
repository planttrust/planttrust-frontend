'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/shared/auth/AuthProvider';
import { Button } from '@/shared/ui/Button';
import { workspaceFor } from '../workspaces';
import { WorkspaceIcon } from './WorkspaceIcon';

/** Top bar for logged-in pages: logo, who is logged in, and Log out. */
export function WorkspaceHeader() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) return null;
  const workspace = workspaceFor(user.role);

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

  return (
    <header className="border-b border-border bg-surface">
      <div className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 py-3 md:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3 lg:gap-4">
          <Link
            href={workspace.home}
            aria-label="PlantTrust workspace home"
            className="block w-[132px] min-w-0 max-w-full sm:w-[150px] sm:shrink-0"
          >
            <Image
              src="/brand/planttrust-wordmark-ink.svg"
              alt="PlantTrust"
              width={150}
              height={36}
              className="block h-auto w-full"
            />
          </Link>
          <span className="hidden min-w-0 items-center gap-1.5 rounded-full bg-tint px-3 py-1 text-caption font-bold tracking-[1px] text-brand sm:inline-flex">
            <WorkspaceIcon path={workspace.icon} className="size-4 shrink-0" />
            <span className="truncate">{workspace.label.toUpperCase()} WORKSPACE</span>
          </span>
        </div>
        <div className="flex min-w-0 items-center justify-end gap-3 sm:max-w-[min(40vw,24rem)]">
          <span
            className="sr-only text-label sm:not-sr-only sm:min-w-0 sm:truncate"
            title={user.name}
          >
            {user.name}
          </span>
          <Button
            variant="secondary"
            onClick={onLogout}
            disabled={busy}
            className="shrink-0 whitespace-nowrap"
          >
            {busy ? 'Logging out…' : 'Log out'}
          </Button>
        </div>
        {error && (
          <p
            role="alert"
            className="col-span-full min-w-0 text-right text-label wrap-anywhere text-red-700"
          >
            {error}
          </p>
        )}
      </div>
    </header>
  );
}
