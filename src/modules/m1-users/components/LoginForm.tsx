'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ApiError } from '@/shared/api/client';
import { useAuth } from '@/shared/auth/AuthProvider';
import type { Role } from '@/shared/auth/session';
import { Button } from '@/shared/ui/Button';
import { Field } from '@/shared/ui/Field';
import { login } from '../api';

const WORKSPACES: { role: Role; label: string; home: string }[] = [
  { role: 'investor', label: 'Investor', home: '/projects' },
  { role: 'company', label: 'Company', home: '/company/projects' },
  { role: 'admin', label: 'Administrator', home: '/' }, // no admin screen yet
  { role: 'regulator', label: 'Regulator', home: '/regulator' },
];

/** The backend's own message for the cases a user can fix; a plain one otherwise. */
function errorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 400) return 'Please enter a valid email and password.';
    if (err.status === 429 && err.retryAfterSeconds) {
      const minutes = Math.ceil(err.retryAfterSeconds / 60);
      return `${err.message} (try again in ${minutes} minute${minutes === 1 ? '' : 's'}).`;
    }
    if ([0, 401, 403, 429].includes(err.status)) return err.message;
  }
  return 'Something went wrong. Please try again.';
}

export function LoginForm() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [role, setRole] = useState<Role>('investor');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login({ email, password, role });
      // The backend set the httpOnly cookie; ask it who is logged in so the whole app knows.
      await refresh();
      router.push(WORKSPACES.find((w) => w.role === role)?.home ?? '/');
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-6 py-16">
      <div className="flex flex-col gap-2">
        <h1 className="text-title">Log in</h1>
        <p className="text-muted">Choose your workspace, then enter your email and password.</p>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-label">Workspace</legend>
          <div className="grid grid-cols-2 gap-2">
            {WORKSPACES.map((w) => (
              <label
                key={w.role}
                className={`flex min-h-12 cursor-pointer items-center justify-center rounded-control border px-3 text-control font-bold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${
                  role === w.role
                    ? 'border-brand bg-tint text-brand'
                    : 'border-border bg-surface text-ink hover:bg-tint'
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
                {w.label}
              </label>
            ))}
          </div>
        </fieldset>

        <Field
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Field
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && (
          <p role="alert" className="text-label text-red-700">
            {error}
          </p>
        )}

        <Button type="submit" disabled={busy || !email || !password}>
          {busy ? 'Logging in…' : 'Log in'}
        </Button>
      </form>
    </main>
  );
}
