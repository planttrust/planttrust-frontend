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

export interface ModuleHealth {
  module: string;
  status: string;
}
