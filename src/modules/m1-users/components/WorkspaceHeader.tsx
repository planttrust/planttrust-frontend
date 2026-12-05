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
      <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 md:px-12">
        <Link href={workspace.home} aria-label="PlantTrust workspace home" className="shrink-0">
          <Image
            src="/brand/planttrust-wordmark-ink.svg"
            alt="PlantTrust"
            width={150}
            height={36}
          />
        </Link>
        <span className="hidden items-center gap-1.5 rounded-full bg-tint px-3 py-1 text-caption font-bold tracking-[1px] text-brand sm:inline-flex">
          <WorkspaceIcon path={workspace.icon} className="size-4" />
          {workspace.label.toUpperCase()} WORKSPACE
        </span>
        <div className="ml-auto flex items-center gap-3">
          <span className="hidden text-label sm:inline">{user.name}</span>
          <Button variant="secondary" onClick={onLogout} disabled={busy} className="min-h-10 py-2">
            {busy ? 'Logging out…' : 'Log out'}
          </Button>
        </div>
        {error && (
          <p role="alert" className="w-full text-right text-label text-red-700">
            {error}
          </p>
        )}
      </div>
    </header>
  );
}
