import type { AuditVerification } from './types';

// Dashboard display data. The Sprint 1 summary endpoint does not supply these rows.
export interface AuditEventRow {
  id: string;
  label: string;
  recordedAt: string;
  recordedAtLabel: string;
  status: AuditVerification['status'];
  hash: string;
}

export interface EscrowTransitionRow {
  id: string;
  escrowReference: string;
  previousStatus: string;
  nextStatus: string;
  recordedAt: string;
  recordedAtLabel: string;
}
