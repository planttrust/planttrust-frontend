/** Investment rules from planttrust-backend contracts/m2-marketplace.md. The backend enforces them. */
import { ApiError } from '@/shared/api/client';
import { formatLkr } from './format';
import type { EscrowState, Investment, Listing } from './types';

/** The largest amount the API accepts. */
export const MAX_AMOUNT = 999999999999.99;

/**
 * The most that could still be invested. The real limit can be lower, because other investors'
 * reservations aren't public; the backend checks that when the reservation is made.
 */
export function remainingFunding({ fundingGoal, fundedAmount }: Listing): number {
  return Math.max(0, Math.round((fundingGoal - fundedAmount) * 100) / 100);
}

/** Reads what was typed (commas allowed) and returns the amount, or why it can't be sent. */
export function parseAmount(
  text: string,
  remaining: number,
): { amount: number; error?: never } | { error: string; amount?: never } {
  const cleaned = text.replace(/[,\s]/g, '');
  if (!cleaned) return { error: 'Enter the amount you want to invest.' };
  if (!/^(\d+(\.\d*)?|\.\d+)$/.test(cleaned)) {
    return { error: 'Enter the amount as a number, for example 25000.' };
  }
  if ((cleaned.split('.')[1]?.length ?? 0) > 2) return { error: 'Use at most two decimal places.' };
  const amount = Number(cleaned);
  if (amount <= 0) return { error: 'The amount must be more than zero.' };
  if (amount > MAX_AMOUNT) return { error: 'This amount is too large.' };
  if (amount > remaining) {
    return { error: `Only ${formatLkr(remaining)} is left to fund in this project.` };
  }
  return { amount };
}

/** A PENDING reservation past its expiry, even if the backend hasn't cancelled it yet. */
export function isExpired({ state, expiresAt }: Investment, now: number): boolean {
  return state === 'PENDING' && expiresAt !== null && now >= Date.parse(expiresAt);
}

export const stateLabel: Record<EscrowState, string> = {
  PENDING: 'Reserved',
  COMMITTED: 'Committed',
  LOCKED: 'Locked in escrow',
  RELEASED: 'Released',
  CANCELLED: 'Cancelled',
};

/** What an investor may do. A LOCKED investment can only be cancelled by an admin. */
export function allowedActions(investment: Investment, now: number) {
  const { state } = investment;
  const expired = isExpired(investment, now);
  return {
    commit: state === 'PENDING' && !expired,
    retryLock: state === 'COMMITTED',
    cancel: (state === 'PENDING' && !expired) || state === 'COMMITTED',
  };
}

/** Plain words for a failed investment request. Never shows a technical message. */
export function investmentErrorMessage(err: unknown): string {
  if (!(err instanceof ApiError)) return 'Something went wrong. Please try again.';
  if (err.code === 'RESERVATION_EXPIRED') {
    return 'This reservation has expired, so it was cancelled. Make a new investment to continue.';
  }
  if (err.code === 'ESCROW_INVALID_TRANSITION' || err.code === 'ESCROW_CONCURRENT_CHANGE') {
    return 'This investment has changed since you loaded it. Check its current status.';
  }
  switch (err.status) {
    case 0:
      return 'We couldn’t reach the server. Check your connection, then check your investments before trying again.';
    case 400:
      return 'The amount wasn’t accepted. Check it and try again.';
    case 401:
      return 'Your session has ended. Sign in again to continue.';
    case 403:
      return 'Your account isn’t allowed to do this. Only verified investors can invest.';
    case 404:
      return 'We couldn’t find this. It may no longer be available.';
    case 409:
      // The backend's conflict messages are written for people, e.g. the remaining funding.
      return err.message;
    case 429: {
      const minutes = Math.ceil((err.retryAfterSeconds ?? 60) / 60);
      return `Too many requests. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`;
    }
    default:
      return 'Something went wrong on our side. Check your investments before trying again.';
  }
}
