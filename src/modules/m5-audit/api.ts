import { apiRequest } from '@/shared/api/client';
import type { AuditVerification, DashboardSummary, ModuleHealth } from './types';

const BASE = '/api/audit';

export function getHealth() {
  return apiRequest<ModuleHealth>(`${BASE}/health`);
}

/** Regulator dashboard counts. Needs a regulator login. */
export function getDashboard() {
  return apiRequest<DashboardSummary>(`${BASE}/dashboard`);
}

/** Public check of a stored audit hash. Throws 400 for a badly formed hash, 404 if not found. */
export function verifyHash(hash: string) {
  return apiRequest<AuditVerification>(`${BASE}/verify/${encodeURIComponent(hash)}`);
}
