import type { Listing } from './types';

/** Funding progress in percent (0–100), as defined in the M2 contract: fundedAmount / fundingGoal. */
export function fundingProgress({ fundedAmount, fundingGoal }: Listing): number {
  return fundingGoal > 0 ? Math.min(100, (fundedAmount / fundingGoal) * 100) : 0;
}

export function formatLkr(amount: number): string {
  return `LKR ${amount.toLocaleString('en-LK')}`;
}

export const statusLabel: Record<Listing['status'], string> = {
  open: 'Open for investment',
  funded: 'Funded',
};

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-LK', { dateStyle: 'medium', timeStyle: 'short' });
}
