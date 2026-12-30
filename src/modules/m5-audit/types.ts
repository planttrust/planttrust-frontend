/** Copied from planttrust-backend contracts/m5-audit.md. Keep the two in sync. */
export interface TrustIndex {
  companyId: string;
  score: number;
  components: Record<string, number>;
  updatedAt: string;
}

/** GET /api/audit/dashboard (regulator). */
export interface DashboardSummary {
  anchoredEvents: number;
  pendingAnchors: number;
  companies: TrustIndex[]; // empty until Sprint 3
}

/** GET /api/audit/verify/:hash (public). */
export interface AuditVerification {
  hash: string;
  status: 'pending' | 'anchored';
  txHash: string | null;
  ledgerIndex: string | null;
  anchoredAt: string | null;
}

/** GET /api/audit/dashboard/events (regulator). */
export interface AuditEvent extends AuditVerification {
  type: string;
  createdAt: string;
}

export interface ModuleHealth {
  module: string;
  status: string;
}
