'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { ApiError } from '@/shared/api/client';
import { Button, buttonClasses } from '@/shared/ui/Button';
import { Field } from '@/shared/ui/Field';
import { resetPassword } from '../api';
import { fieldError, passwordProblem, tooManyMessage } from '../forms';
import { AuthCard } from './AuthCard';

type Errors = { password?: string; confirm?: string };

function errorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 429) return tooManyMessage(err);
    if (err.status === 0) return err.message;
  }
  return 'Something went wrong. Please try again.';
}

/** /reset-password?token=…: the page the emailed link opens. Sets a new password. */
export function ResetPasswordForm() {
  const params = useSearchParams();
  // Read once: the token is then taken out of the address bar (see below).
  const [token] = useState(() => params.get('token') ?? '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState<string | null>(null);
  const [linkBroken, setLinkBroken] = useState(false);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  // Keep the token out of the address bar and the browser history once it has been read.
  useEffect(() => {
    if (window.location.search) window.history.replaceState(null, '', '/reset-password');
  }, []);

  // Next.js keeps this page alive in the background (cacheComponents), so empty the passwords
  // whenever the page is left.
  useEffect(
    () => () => {
      setPassword('');
      setConfirm('');
      setShowPasswords(false);
    },
    [],
  );

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found: Errors = {};
    const problem = passwordProblem(password);
    if (problem) found.password = problem;
    if (confirm !== password) found.confirm = "The passwords don't match.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    setError(null);
    try {
      await resetPassword({ token, newPassword: password });
      setPassword('');
      setConfirm('');
      setShowPasswords(false);
      setDone(true);
    } catch (err) {
      const problem = fieldError(err, 'newPassword');
      if (problem) setErrors({ password: problem });
      else if (err instanceof ApiError && err.status === 400) setLinkBroken(true);
      else setError(errorMessage(err));
    }
    setBusy(false);
  }

  if (done) {
    return (
      <AuthCard
        eyebrow="ACCOUNT RECOVERY"
        title="Password changed"
        intro="You can now sign in with your new password."
      >
        <Link href="/login" className={`${buttonClasses('primary')} mt-6 w-full`}>
          Sign in
        </Link>
      </AuthCard>
    );
  }

  if (!token || linkBroken) {
    return (
      <AuthCard
        eyebrow="ACCOUNT RECOVERY"
        title="This link doesn't work"
        intro="A reset link works once, for 30 minutes. Ask for a new one and use the newest email."
      >
        <Link href="/forgot-password" className={`${buttonClasses('primary')} mt-6 w-full`}>
          Get a new link
        </Link>
        <Link href="/login" className="mt-5 block text-center text-label text-brand">
          Back to sign in
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard eyebrow="ACCOUNT RECOVERY" title="Choose a new password">
      <form onSubmit={onSubmit} className="mt-2 flex flex-col gap-4" noValidate>
        <Field
          label="New password"
          type={showPasswords ? 'text' : 'password'}
          autoComplete="new-password"
          required
          hint="At least 8 characters."
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setErrors((old) => ({ ...old, password: undefined }));
          }}
          error={errors.password}
        />
        <Field
          label="Confirm new password"
          type={showPasswords ? 'text' : 'password'}
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(e) => {
            setConfirm(e.target.value);
            setErrors((old) => ({ ...old, confirm: undefined }));
          }}
          error={errors.confirm}
        />
        <label className="flex items-center gap-2 text-label font-normal text-muted">
          <input
            type="checkbox"
            checked={showPasswords}
            onChange={(e) => setShowPasswords(e.target.checked)}
            className="size-4 accent-brand"
          />
          Show passwords
        </label>
        {error && (
          <p role="alert" className="text-label text-red-700">
            {error}
          </p>
        )}
        <Button type="submit" disabled={busy || !password || !confirm} className="w-full">
          {busy ? 'Saving…' : 'Save new password'}
        </Button>
      </form>
    </AuthCard>
  );
}
