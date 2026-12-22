'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { ApiError } from '@/shared/api/client';
import { useAuth } from '@/shared/auth/AuthProvider';
import { Button } from '@/shared/ui/Button';
import { Field } from '@/shared/ui/Field';
import { register } from '../api';
import type { RegisterInput } from '../types';
import { workspaceFor } from '../workspaces';
import { WorkspaceIcon } from './WorkspaceIcon';

type SignUpRole = 'investor' | 'company';

// Only investors and companies sign up here. Admin and regulator accounts come by invitation.
const ACCOUNT_TYPES: { role: SignUpRole; text: string }[] = [
  { role: 'investor', text: 'Explore and invest in projects' },
  { role: 'company', text: 'Register and manage land projects' },
];

const EMPTY = {
  name: '',
  email: '',
  password: '',
  confirm: '',
  companyName: '',
  registrationNumber: '',
  contactEmail: '',
};
type Values = typeof EMPTY;
type Errors = Partial<Record<keyof Values, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The same limits as the backend (contracts/m1-users.md), so most mistakes show before sending. */
function check(v: Values, role: SignUpRole): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = 'Enter your full name.';
  if (!EMAIL.test(v.email.trim())) e.email = 'Enter a valid email address.';
  if (v.password.length < 8) e.password = 'Use at least 8 characters.';
  // The backend limit is 72 bytes, and Sinhala or Tamil letters take 3 bytes each.
  else if (new TextEncoder().encode(v.password).length > 72)
    e.password = 'This password is too long.';
  if (v.confirm !== v.password) e.confirm = "The passwords don't match.";
  if (role === 'company') {
    if (v.companyName.trim().length < 2) e.companyName = 'Enter the registered company name.';
    if (v.registrationNumber.trim().length < 2)
      e.registrationNumber = 'Enter the registration number.';
    if (!EMAIL.test(v.contactEmail.trim())) e.contactEmail = 'Enter a valid email address.';
  }
  return e;
}

/** The backend's message for the password field, e.g. "This password is too common…". */
function passwordProblem(err: unknown): string | undefined {
  if (!(err instanceof ApiError) || err.status !== 400) return undefined;
  const password = (err.details as { fieldErrors?: { password?: unknown } } | undefined)
    ?.fieldErrors?.password;
  return Array.isArray(password) && typeof password[0] === 'string' ? password[0] : undefined;
}

/** The backend's own message when it helps (email taken, too many tries); a plain one otherwise. */
function errorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 400) return 'Some details are not valid. Please check them and try again.';
    if (err.status === 429 && err.retryAfterSeconds) {
      const minutes = Math.ceil(err.retryAfterSeconds / 60);
      return `${err.message} (try again in ${minutes} minute${minutes === 1 ? '' : 's'}).`;
    }
    if ([0, 409, 429].includes(err.status)) return err.message;
  }
  return 'Something went wrong. Please try again.';
}

/** Sign-up page: a welcome column and the sign-up card. */
export function RegisterForm() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [role, setRole] = useState<SignUpRole>('investor');
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Next.js keeps this page alive in the background (cacheComponents in next.config.ts),
  // so empty both password fields whenever the page is left.
  useEffect(
    () => () => {
      setValues((v) => ({ ...v, password: '', confirm: '' }));
      setShowPasswords(false);
    },
    [],
  );

  /** Saves what was typed and clears that field's message. */
  function update(key: keyof Values) {
    return (e: ChangeEvent<HTMLInputElement>) => {
      setValues((v) => ({ ...v, [key]: e.target.value }));
      setErrors((old) => ({ ...old, [key]: undefined }));
    };
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = check(values, role);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setError('Please check the highlighted fields.');
      return;
    }
    setBusy(true);
    setError(null);
    const account = {
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
    };
    const input: RegisterInput =
      role === 'company'
        ? {
            role,
            ...account,
            company: {
              companyName: values.companyName.trim(),
              registrationNumber: values.registrationNumber.trim(),
              contactEmail: values.contactEmail.trim(),
            },
          }
        : { role, ...account };
    try {
      await register(input);
      // The backend created the account and set the login cookie; tell the whole app who this is.
      await refresh();
      // Account created: empty the whole form so nothing is left on the page.
      // `role` below is still the account type just created, so the redirect is unchanged.
      setRole('investor');
      setValues(EMPTY);
      setErrors({});
      setShowPasswords(false);
      setBusy(false);
      router.push(workspaceFor(role).home);
    } catch (err) {
      const password = passwordProblem(err);
      if (password) {
        setErrors({ password });
        setError('Please check the highlighted fields.');
      } else {
        setError(errorMessage(err));
      }
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-[1320px] flex-col px-5 pt-6 pb-6 md:px-12 md:pt-8">
      <div className="flex items-center justify-between gap-4">
        <Link href="/" className="inline-flex" aria-label="PlantTrust home">
          <Image
            src="/brand/planttrust-wordmark-ink.svg"
            alt="PlantTrust"
            width={190}
            height={46}
            priority
          />
        </Link>
        <p className="text-label font-normal text-muted">
          <span className="hidden sm:inline">Already have an account? </span>
          <Link href="/login" className="font-bold text-brand">
            Sign in
          </Link>
        </p>
      </div>

      <div className="grid items-start gap-6 py-6 md:grid-cols-[1.1fr_1fr] md:gap-[clamp(40px,7vw,96px)] md:py-10">
        {/* Welcome column: hidden on small screens */}
        <div className="hidden md:block md:pt-6">
          <span className="text-caption font-bold tracking-[1.8px] text-brand">
            ACCOUNT REGISTRATION
          </span>
          <h1 className="my-5 text-[clamp(38px,4vw,56px)] leading-[1.13] font-bold tracking-[-1.5px]">
            Start with a verified
            <br />
            foundation.
          </h1>
          <p className="max-w-[430px] text-lg leading-relaxed text-muted">
            Your account, supporting records and review progress in one place.
          </p>
          <div className="mt-6 overflow-hidden rounded-[20px]">
            <Image
              src="/images/hill-estate.jpg"
              alt="Terraced hill-country plantation"
              width={1600}
              height={899}
              sizes="(min-width: 768px) 50vw, 0px"
              className="h-[280px] w-full object-cover"
              priority
            />
          </div>
        </div>

        {/* Sign-up card */}
        <div className="mx-auto w-full max-w-[480px] rounded-[22px] border border-border bg-surface p-6 shadow-[0_12px_38px_#153e2b08] sm:p-8 md:max-w-none">
          <span className="text-caption font-bold tracking-[1.8px] text-brand">
            CREATE YOUR ACCOUNT
          </span>
          <h2 className="mt-3 mb-3 text-[30px] leading-tight font-bold">Join PlantTrust</h2>
          <p className="text-muted">Choose how you&apos;ll use PlantTrust.</p>

          <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-4" noValidate>
            <fieldset>
              <legend className="sr-only">Account type</legend>
              <div className="grid grid-cols-2 gap-2">
                {ACCOUNT_TYPES.map((t) => {
                  const w = workspaceFor(t.role);
                  const selected = role === t.role;
                  return (
                    <label
                      key={t.role}
                      className={`flex cursor-pointer flex-col gap-1 rounded-control border p-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${
                        selected
                          ? 'border-brand bg-tint text-brand shadow-[inset_0_0_0_1px_var(--color-brand)]'
                          : 'border-border bg-surface text-[#435c4e] hover:bg-tint'
                      }`}
                    >
                      <input
                        type="radio"
                        name="account-type"
                        value={t.role}
                        checked={selected}
                        onChange={() => setRole(t.role)}
                        className="sr-only"
                      />
                      <span className="flex items-center gap-2 text-control font-bold">
                        <WorkspaceIcon path={w.icon} />
                        {w.label}
                      </span>
                      <span className="text-caption text-muted">{t.text}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <Field
              label="Full name"
              autoComplete="name"
              required
              value={values.name}
              onChange={update('name')}
              error={errors.name}
            />
            <Field
              label="Email address"
              type="email"
              autoComplete="email"
              required
              value={values.email}
              onChange={update('email')}
              error={errors.email}
            />
            <Field
              label="Create a password"
              type={showPasswords ? 'text' : 'password'}
              autoComplete="new-password"
              required
              hint="At least 8 characters."
              value={values.password}
              onChange={update('password')}
              error={errors.password}
            />
            <Field
              label="Confirm password"
              type={showPasswords ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={values.confirm}
              onChange={update('confirm')}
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

            {role === 'company' && (
              <fieldset className="flex flex-col gap-4 border-t border-border pt-4">
                <legend className="text-label">Company details</legend>
                <Field
                  label="Registered company name"
                  autoComplete="organization"
                  required
                  value={values.companyName}
                  onChange={update('companyName')}
                  error={errors.companyName}
                />
                <Field
                  label="Company registration number"
                  required
                  value={values.registrationNumber}
                  onChange={update('registrationNumber')}
                  error={errors.registrationNumber}
                />
                <Field
                  label="Company contact email"
                  type="email"
                  required
                  value={values.contactEmail}
                  onChange={update('contactEmail')}
                  error={errors.contactEmail}
                />
              </fieldset>
            )}

            {error && (
              <p role="alert" className="text-label text-red-700">
                {error}
              </p>
            )}

            <Button type="submit" disabled={busy} className="w-full">
              {busy ? 'Creating your account…' : `Create ${role} account`}
            </Button>
          </form>

          <p className="mt-5 text-caption text-muted">
            Administrator and regulator accounts are set up by invitation, not public sign-up.
          </p>
        </div>
      </div>

      <div className="flex justify-center text-caption text-muted md:justify-start">
        <span>© 2026 PlantTrust</span>
      </div>
    </main>
  );
}
