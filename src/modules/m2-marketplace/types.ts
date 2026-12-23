/** Copied from planttrust-backend contracts/m2-marketplace.md. Keep the two in sync. */
export type ListingStatus = 'open' | 'funded';

/** A public marketplace project (GET /api/marketplace/listings). */
export interface Listing {
  projectId: string;
  title: string;
  location: string;
  district: string;
  crop: string;
  fundingGoal: number; // LKR
  fundedAmount: number; // LKR
  expectedReturn: number; // % per year
  duration: number; // months
  photo: string | null;
  status: ListingStatus;
  anchorId: string | null;
  trustIndex: number | null; // 0-100, null until Sprint 3
  riskRank: number | null; // 1 = lowest risk, null until Sprint 3
  certificateStatus: 'active' | 'revoked' | 'none';
}

export type EscrowState = 'PENDING' | 'COMMITTED' | 'LOCKED' | 'RELEASED' | 'CANCELLED';

/** An investment (POST /api/marketplace/investments and GET /investments/mine). */
export interface Investment {
  id: string;
  investorId: string;
  projectId: string;
  amount: number; // LKR
  trustIndexSnapshot: number | null;
  state: EscrowState;
  createdAt: string;
  expiresAt: string | null; // end of the reservation while PENDING, otherwise null
}

export interface EscrowTransition {
  id: string;
  from: EscrowState | null;
  to: EscrowState;
  actorId: string; // user id, or 'system'
  reason: string;
  reportId: string | null;
  previousHash: string;
  transitionHash: string;
  createdAt: string;
}

/** GET /api/marketplace/investments/:id */
export interface InvestmentDetail extends Investment {
  transitions: EscrowTransition[]; // oldest first; empty until the first commit or cancel
}

export interface ModuleHealth {
  module: string;
  status: string;
}
