import { apiRequest } from '@/shared/api/client';
import type { EscrowState, Investment, InvestmentDetail, Listing, ModuleHealth } from './types';

const BASE = '/api/marketplace';

export function getHealth() {
  return apiRequest<ModuleHealth>(`${BASE}/health`);
}

/** Open and funded projects for Explore projects. Public: no login needed. */
export function listListings() {
  return apiRequest<Listing[]>(`${BASE}/listings`);
}

/** One public project. Throws an ApiError with status 404 if it doesn't exist or isn't public. */
export function getListing(projectId: string) {
  return apiRequest<Listing>(`${BASE}/listings/${encodeURIComponent(projectId)}`);
}

// Investments. All need the login cookie; the backend takes the investor's id from it.

/** Reserves funding for 30 minutes: creates a PENDING investment. Investors only. */
export function createInvestment(projectId: string, amount: number) {
  return apiRequest<Investment>(`${BASE}/investments`, {
    method: 'POST',
    body: { projectId, amount },
  });
}

/** PENDING to COMMITTED, then LOCKED. On a COMMITTED investment it only retries the lock. */
export function commitInvestment(investmentId: string) {
  return apiRequest<{ state: EscrowState }>(
    `${BASE}/investments/${encodeURIComponent(investmentId)}/commit`,
    { method: 'POST' },
  );
}

export function cancelInvestment(investmentId: string) {
  return apiRequest<{ state: EscrowState }>(
    `${BASE}/investments/${encodeURIComponent(investmentId)}/cancel`,
    { method: 'POST' },
  );
}

/** The logged-in investor's investments, newest first. */
export function listMyInvestments() {
  return apiRequest<Investment[]>(`${BASE}/investments/mine`);
}

/** One investment with its history. 404 if it doesn't exist or belongs to someone else. */
export function getInvestment(investmentId: string) {
  return apiRequest<InvestmentDetail>(`${BASE}/investments/${encodeURIComponent(investmentId)}`);
}
