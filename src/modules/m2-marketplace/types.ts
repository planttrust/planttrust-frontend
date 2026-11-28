/** Copied from planttrust-backend contracts/m2-marketplace.md. Keep the two in sync. */

export interface Listing {
  projectId: string;
  title: string;
  location: string;
  district: string;
  crop: string;
  fundingGoal: number;
  fundedAmount: number;
  expectedReturn: number;
  duration: number;
  photo: string | null;
  status: 'open' | 'funded';
  anchorId: string | null;
  trustIndex: number | null;
  riskRank: number | null;
  certificateStatus: 'active' | 'revoked' | 'none';
}

export interface ModuleHealth {
  module: string;
  status: string;
}
