'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { ApiError } from '@/shared/api/client';
import { Button, buttonClasses } from '@/shared/ui/Button';
import { Field } from '@/shared/ui/Field';
import { forgotPassword } from '../api';
import { EMAIL_PATTERN, tooManyMessage } from '../forms';
import { AuthCard } from './AuthCard';

function errorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 400) return 'Enter a valid email address.';
    if (err.status === 429) return tooManyMessage(err);
    if (err.status === 0) return err.message;
  }
  return 'Something went wrong. Please try again.';
}

/** /forgot-password: asks for the email and sends a reset link. */
export function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();
    if (!EMAIL_PATTERN.test(value)) {
      setError('Enter a valid email address.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await forgotPassword(value);
      setSentTo(value);
      setEmail('');
    } catch (err) {
      setError(errorMessage(err));
    }
    setBusy(false);
  }

  // The backend answers the same whether or not the email has an account, so this page does too.
  if (sentTo) {
    return (
      <AuthCard eyebrow="ACCOUNT RECOVERY" title="Check your email">
        <p role="status" className="text-muted">
          If an account uses <span className="font-bold text-ink break-all">{sentTo}</span>, we have
          sent it a link to choose a new password. The link works once, for 30 minutes.
        </p>
        <p className="mt-3 text-label font-normal text-muted">
          No email after a few minutes? Check your spam folder, or{' '}
          <button
            type="button"
            onClick={() => setSentTo(null)}
            className="font-bold text-brand underline underline-offset-4"
          >
            try again
          </button>
          .
        </p>
        <Link href="/login" className={`${buttonClasses('secondary')} mt-6 w-full`}>
          Back to sign in
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      eyebrow="ACCOUNT RECOVERY"
      title="Reset your password"
      intro="Enter the email you sign in with. We'll send you a link to choose a new password."
    >
      <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-4" noValidate>
        <Field
          label="Email address"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {error && (
          <p role="alert" className="text-label text-red-700">
            {error}
          </p>
        )}
        <Button type="submit" disabled={busy || !email.trim()} className="w-full">
          {busy ? 'Sending…' : 'Send reset link'}
        </Button>
      </form>
      <Link href="/login" className="mt-5 block text-center text-label text-brand">
        Back to sign in
      </Link>
    </AuthCard>
  );
}
