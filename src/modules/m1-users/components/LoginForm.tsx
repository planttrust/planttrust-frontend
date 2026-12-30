'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { ApiError } from '@/shared/api/client';
import { useAuth } from '@/shared/auth/AuthProvider';
import type { Role } from '@/shared/auth/session';
import { Button, buttonClasses } from '@/shared/ui/Button';
import { Field } from '@/shared/ui/Field';
import { login } from '../api';
import { safeNextPath, tooManyMessage } from '../forms';
import { WORKSPACES, workspaceFor } from '../workspaces';
import { WorkspaceIcon } from './WorkspaceIcon';

/** The backend's own message for the cases a user can fix; a plain one otherwise. */
function errorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 400) return 'Please enter a valid email and password.';
    if (err.status === 429) return tooManyMessage(err);
    if ([0, 401, 403, 429].includes(err.status)) return err.message;
  }
  return 'Something went wrong. Please try again.';
}

/** Login page: a welcome column and the sign-in card. */
export function LoginForm() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [role, setRole] = useState<Role>('investor');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const workspace = workspaceFor(role);

  // Next.js keeps this page alive in the background (cacheComponents in next.config.ts),
  // so whatever was typed would still be here when someone comes back, even after log out.
  // Empty the password whenever the page is left.
  useEffect(
    () => () => {
      setPassword('');
      setShowPassword(false);
    },
    [],
  );

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login({ email, password, role });
      // The backend set the httpOnly cookie; ask it who is logged in so the whole app knows.
      await refresh();
      // Signed in: empty the form so the next visit to this page starts clean.
      // `workspace` below still holds the role used to sign in, so the redirect is unchanged.
      setRole('investor');
      setEmail('');
      setPassword('');
      setShowPassword(false);
      setBusy(false);
      // Back to the page that sent the user here (RequireRole adds ?next=), else the workspace.
      const next = safeNextPath(new URLSearchParams(window.location.search).get('next'));
      router.push(next ?? workspace.home);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-[1320px] flex-col px-5 pt-6 pb-6 md:px-12 md:pt-8">
      <Link href="/" className="inline-flex self-start" aria-label="PlantTrust home">
        <Image
          src="/brand/planttrust-wordmark-ink.svg"
          alt="PlantTrust"
          width={190}
          height={46}
          priority
        />
      </Link>

      <div className="grid items-center gap-6 py-6 md:grid-cols-[1.1fr_1fr] md:gap-[clamp(40px,7vw,96px)] md:py-10">
        {/* Welcome column: hidden on small screens */}
        <div className="hidden md:block">
          <span className="text-caption font-bold tracking-[1.8px] text-brand">
            YOUR LAND INVESTMENT WORKSPACE
          </span>
          <h1 className="my-5 text-[clamp(38px,4vw,56px)] leading-[1.13] font-bold tracking-[-1.5px]">
            A clearer view.
            <br />
            Every time you return.
          </h1>
          <p className="max-w-[430px] text-lg leading-relaxed text-muted">
            Keep your projects, evidence and next steps together.
          </p>
          <div className="mt-6 overflow-hidden rounded-[20px]">
            <Image
              src="/images/land-aerial.jpg"
              alt="Aerial view of green farmland"
              width={1400}
              height={1050}
              sizes="(min-width: 768px) 50vw, 0px"
              className="h-[280px] w-full object-cover"
              priority
            />
          </div>
        </div>

        {/* Sign-in card */}
        <div className="mx-auto w-full max-w-[480px] rounded-[22px] border border-border bg-surface p-6 shadow-[0_12px_38px_#153e2b08] sm:p-8 md:max-w-none">
          <span className="text-caption font-bold tracking-[1.8px] text-brand">WELCOME BACK</span>
          <h2 className="mt-3 mb-3 text-[30px] leading-tight font-bold">Sign in to PlantTrust</h2>
          <p className="text-muted">Choose your workspace to continue.</p>

          <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-4" noValidate>
            <fieldset>
              <legend className="sr-only">Workspace</legend>
              <div className="grid grid-cols-2 gap-2">
                {WORKSPACES.map((w) => (
                  <label
                    key={w.role}
                    className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-control border px-3 text-control font-bold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${
                      role === w.role
                        ? 'border-brand bg-tint text-brand shadow-[inset_0_0_0_1px_var(--color-brand)]'
                        : 'border-border bg-surface text-[#435c4e] hover:bg-tint'
                    }`}
                  >
                    <input
                      type="radio"
                      name="workspace"
                      value={w.role}
                      checked={role === w.role}
                      onChange={() => setRole(w.role)}
                      className="sr-only"
                    />
                    <WorkspaceIcon path={w.icon} />
                    {w.label}
                  </label>
                ))}
              </div>
              <p className="mt-3 min-h-10 text-label font-normal text-muted" aria-live="polite">
                {workspace.help}
              </p>
            </fieldset>

            <Field
              label="Email address"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <div className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="login-password" className="text-label">
                  Password
                </label>
                <Link href="/forgot-password" className="text-label text-brand">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-12 w-full rounded-control border border-border bg-surface px-4 py-3 pr-20 text-control text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-controls="login-password"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1 right-1.5 min-h-10 rounded-md bg-tint px-3 text-label text-brand focus-visible:outline-2 focus-visible:outline-brand"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="text-label text-red-700">
                {error}
              </p>
            )}

            <Button type="submit" disabled={busy || !email || !password} className="w-full">
              {busy ? 'Signing in…' : `Continue as ${workspace.label.toLowerCase()}`}
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3 text-label font-normal text-muted before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
            New to PlantTrust?
          </div>
          <Link href="/register" className={`${buttonClasses('secondary')} w-full`}>
            Create an account
          </Link>
          <Link href="/projects" className="mt-5 block text-center text-label text-brand">
            Browse projects first
          </Link>
        </div>
      </div>

      <div className="flex justify-center text-caption text-muted md:justify-start">
        <span>© 2026 PlantTrust</span>
      </div>
    </main>
  );
}
