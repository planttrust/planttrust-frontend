'use client';

import { MailCheck } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { ApiError } from '@/shared/api/client';
import { useAuth } from '@/shared/auth/AuthProvider';
import { Button, buttonClasses } from '@/shared/ui/Button';
import { Field } from '@/shared/ui/Field';
import { sendVerificationCode, verifyEmail } from '../api';
import { tooManyMessage } from '../forms';
import { workspaceHome } from '../workspaces';

/** The backend allows one new code a minute. */
const RESEND_WAIT_MS = 60_000;

/** The backend's messages here are written for users ("That code is not right. 3 tries left."). */
function errorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.code === 'VALIDATION_ERROR') return 'Enter the 6 digits from the email.';
    if (err.status === 429) return tooManyMessage(err);
    if ([0, 400].includes(err.status)) return err.message;
  }
  return 'Something went wrong. Please try again.';
}

/** /verify-email: the 6-digit code step after sign-up. Any logged-in user (inside RequireRole). */
export function VerifyEmailForm() {
  const { user, refresh } = useAuth();
  // ?sent=1: sign-up has just emailed the first code.
  const justSent = useSearchParams().get('sent') === '1';
  const [code, setCode] = useState('');
  const [notice, setNotice] = useState<string | null>(
    justSent ? 'We sent a 6-digit code to your email address.' : null,
  );
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [waiting, setWaiting] = useState(justSent);

  // "Send a new code" rests for a minute after each code.
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => setWaiting(false), RESEND_WAIT_MS);
    return () => clearTimeout(timer);
  }, [waiting]);

  if (!user) return null;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^\d{6}$/.test(code)) {
      setError('Enter the 6 digits from the email.');
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await verifyEmail(code);
      setCode('');
      await refresh(); // /me now says emailVerified: true, so the success view shows
    } catch (err) {
      // 409: already verified (perhaps in another tab).
      if (err instanceof ApiError && err.status === 409) await refresh();
      else setError(errorMessage(err));
    }
    setBusy(false);
  }

  async function onResend() {
    setSending(true);
    setError(null);
    setNotice(null);
    try {
      await sendVerificationCode();
      setNotice('We sent a new code. It works for 10 minutes.');
      setWaiting(true);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) await refresh();
      else setError(errorMessage(err));
    }
    setSending(false);
  }

  const home = workspaceHome(user.role) ?? '/';

  return (
    <main className="mx-auto w-full max-w-xl px-5 py-10 md:px-8">
      <div className="rounded-[22px] border border-border bg-surface p-6 shadow-[0_12px_38px_#153e2b08] sm:p-8">
        <MailCheck aria-hidden="true" className="size-8 text-brand" />
        {user.emailVerified ? (
          <>
            <h1 className="mt-4 text-title">Your email is verified</h1>
            <p className="mt-2 text-muted">Thank you. Your account is ready to use.</p>
            <Link href={home} className={`${buttonClasses('primary')} mt-6 w-full`}>
              Continue
            </Link>
          </>
        ) : (
          <>
            <h1 className="mt-4 text-title">Verify your email</h1>
            <p className="mt-2 text-muted">
              Enter the 6-digit code we emailed you. A code works for 10 minutes.
            </p>
            {notice && (
              <p
                role="status"
                className="mt-4 rounded-control bg-tint px-4 py-3 text-label text-brand"
              >
                {notice}
              </p>
            )}
            <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-4" noValidate>
              <Field
                label="6-digit code"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="text-lg tracking-[0.4em]"
              />
              {error && (
                <p role="alert" className="text-label text-red-700">
                  {error}
                </p>
              )}
              <Button type="submit" disabled={busy || code.length !== 6} className="w-full">
                {busy ? 'Checking…' : 'Verify email'}
              </Button>
            </form>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-label font-normal text-muted">
              <span>No code, or it expired?</span>
              <Button
                variant="secondary"
                onClick={() => void onResend()}
                disabled={sending || waiting}
                className="min-h-10 py-2"
              >
                {sending ? 'Sending…' : waiting ? 'Code sent' : 'Send a new code'}
              </Button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
