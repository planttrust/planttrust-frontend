import { apiRequest } from '@/shared/api/client';
import type {
  AuditEvent,
  AuditVerification,
  DashboardSummary,
  ModuleHealth,
  TrustIndex,
} from './types';

const BASE = '/api/audit';

export class InvalidDashboardResponse extends Error {}

export function getHealth() {
  return apiRequest<ModuleHealth>(`${BASE}/health`);
}

export async function getDashboard(signal?: AbortSignal): Promise<DashboardSummary> {
  const payload = await apiRequest<unknown>(`${BASE}/dashboard`, { signal });

  if (
    !isRecord(payload) ||
    !isCount(payload.anchoredEvents) ||
    !isCount(payload.pendingAnchors) ||
    !Number.isSafeInteger(payload.anchoredEvents + payload.pendingAnchors) ||
    !Array.isArray(payload.companies) ||
    !payload.companies.every(isTrustIndex)
  ) {
    throw new InvalidDashboardResponse('The dashboard response does not match the M5 contract.');
  }

  return {
    anchoredEvents: payload.anchoredEvents,
    pendingAnchors: payload.pendingAnchors,
    companies: payload.companies,
  };
}

export function getRecentAuditEvents(signal?: AbortSignal) {
  return apiRequest<AuditEvent[]>(`${BASE}/dashboard/events`, { signal });
}

/** Public check of a stored audit hash. Throws 400 for a badly formed hash, 404 if not found. */
export function verifyHash(hash: string) {
  return apiRequest<AuditVerification>(`${BASE}/verify/${encodeURIComponent(hash)}`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isTrustIndex(value: unknown): value is TrustIndex {
  return (
    isRecord(value) &&
    typeof value.companyId === 'string' &&
    value.companyId.trim().length > 0 &&
    typeof value.score === 'number' &&
    Number.isFinite(value.score) &&
    value.score >= 0 &&
    value.score <= 100 &&
    isRecord(value.components) &&
    Object.values(value.components).every(
      (component) => typeof component === 'number' && Number.isFinite(component),
    ) &&
    typeof value.updatedAt === 'string' &&
    Number.isFinite(Date.parse(value.updatedAt))
  );
}
