import { apiRequest } from '@/shared/api/client';
import type { Listing, ModuleHealth } from './types';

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
