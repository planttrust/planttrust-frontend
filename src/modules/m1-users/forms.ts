import { ApiError } from '@/shared/api/client';

/** Shared by the M1 forms: the same checks as the backend (contracts/m1-users.md). */
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** What's wrong with a new password, or undefined if it's fine to send. */
export function passwordProblem(password: string): string | undefined {
  if (password.length < 8) return 'Use at least 8 characters.';
  // The backend limit is 72 bytes, and Sinhala or Tamil letters take 3 bytes each.
  if (new TextEncoder().encode(password).length > 72) return 'This password is too long.';
  return undefined;
}

/** The backend's message for one field of a 400, e.g. "This password is too common…". */
export function fieldError(err: unknown, field: string): string | undefined {
  if (!(err instanceof ApiError) || err.status !== 400) return undefined;
  const messages = (err.details as { fieldErrors?: Record<string, unknown> } | undefined)
    ?.fieldErrors?.[field];
  return Array.isArray(messages) && typeof messages[0] === 'string' ? messages[0] : undefined;
}

/** A 429's message with how long to wait, e.g. "Too many requests (try again in 3 minutes)." */
export function tooManyMessage(err: ApiError): string {
  if (!err.retryAfterSeconds) return err.message;
  const minutes = Math.ceil(err.retryAfterSeconds / 60);
  return `${err.message} (try again in ${minutes} minute${minutes === 1 ? '' : 's'}).`;
}

/**
 * A path inside this app to go back to after signing in, or null. Only same-site paths
 * ("/company/projects"), never "//other.site" or "/\other.site", and never the login or sign-up page.
 */
export function safeNextPath(value: string | null): string | null {
  if (!value || !value.startsWith('/')) return null;
  const base = 'https://planttrust.invalid';
  let url: URL;
  try {
    url = new URL(value, base);
  } catch {
    return null;
  }
  if (url.origin !== base) return null;
  if (url.pathname === '/login' || url.pathname === '/register') return null;
  return url.pathname + url.search + url.hash;
}
