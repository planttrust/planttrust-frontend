import type { Listing } from './types';

export const mockListings: Listing[] = [
  {
    projectId: 'demo-1',
    title: 'Hill-country tea estate',
    location: 'Nuwara Eliya',
    district: 'Nuwara Eliya',
    crop: 'Tea',
    fundingGoal: 12_000_000,
    fundedAmount: 0,
    expectedReturn: 12,
    duration: 24,
    photo: null,
    status: 'open',
    anchorId: null,
    trustIndex: null,
    riskRank: null,
    certificateStatus: 'none',
  },
];
