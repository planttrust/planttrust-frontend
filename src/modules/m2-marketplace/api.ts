import { ApiError, apiRequest, withMockFallback } from '@/shared/api/client';
import { mockListings } from './mocks';
import type { Listing, ModuleHealth } from './types';

const BASE = '/api/marketplace';

export function getHealth() {
  return apiRequest<ModuleHealth>(`${BASE}/health`);
}

export function listListings() {
  return withMockFallback(() => apiRequest<Listing[]>(`${BASE}/listings`), mockListings);
}

/**
 * One public project. Throws ApiError with status 404 when the project doesn't exist or isn't
 * public (draft or completed). No 404 fallback to mocks here: for this route a 404 means
 * "not found", not "route not built yet".
 */
export async function getListing(projectId: string): Promise<Listing> {
  if (process.env.NEXT_PUBLIC_USE_MOCKS === 'true') {
    const mock = mockListings.find((item) => item.projectId === projectId);
    if (!mock) throw new ApiError(404, 'NOT_FOUND', 'Marketplace listing not found');
    return mock;
  }
  return apiRequest<Listing>(`${BASE}/listings/${encodeURIComponent(projectId)}`);
}
