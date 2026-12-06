/** Copied from planttrust-backend contracts/m4-geofencing.md. Keep the two in sync. */
export type ProjectStatus = 'draft' | 'open' | 'funded' | 'completed';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface ProjectSummary {
  id: string;
  companyId: string;
  title: string;
  location: string;
  fundingGoal: number; // LKR
  status: ProjectStatus;
  district: string;
  cropType: string;
  photoUrl: string | null;
  expectedReturnPct: number;
  durationMonths: number;
  anchorId: string | null;
}

export interface Milestone {
  title: string;
  targetDate: string;
  description?: string;
}

export interface ProjectDocument {
  id: string;
  documentType: 'LAND_DEED' | 'SURVEY_PLAN' | 'OTHER';
  name: string;
  url: string;
  fileHash: string;
  uploadedAt: string;
}

/** What GET /api/geofencing/projects/mine returns for each project. */
export interface ProjectDetail extends ProjectSummary {
  description: string;
  boundary: LatLng[]; // closed ring of land points
  centroid: LatLng; // centre, for the map
  areaHectares: number;
  documents: ProjectDocument[];
  milestones: Milestone[];
  risks: string;
  createdAt: string;
}

export interface ModuleHealth {
  module: string;
  status: string;
}
