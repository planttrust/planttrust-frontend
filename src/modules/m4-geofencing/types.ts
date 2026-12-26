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

export type ProjectDocumentType = ProjectDocument['documentType'];

/** What the client sends for each document. */
export interface ProjectDocumentInput {
  documentType: ProjectDocumentType;
  name: string;
  url: string;
  fileHash: string; // SHA-256 of the file, 64 lowercase hex characters
}

/** Body of POST /api/geofencing/projects, in the order of the six Register project steps. */
export interface RegisterProjectInput {
  // 1. Project & photo
  title: string;
  description: string;
  cropType: string;
  photoUrl?: string;
  // 2. Land & location
  location: string;
  district: string;
  boundary: LatLng[]; // closed ring: the last point equals the first
  // 3. Documents
  documents: ProjectDocumentInput[];
  // 4. Funding & terms
  fundingGoal: number; // LKR, at most 2 decimal places
  expectedReturnPct: number;
  durationMonths: number;
  // 5. Milestones & risks
  milestones: Milestone[];
  risks: string;
  // 6. Review
  status?: 'draft' | 'open';
}

/** What POST /api/geofencing/check returns. */
export interface LocationCheck {
  projectId: string;
  inside: boolean;
}

/** What POST /api/geofencing/photos/check returns. */
export interface PhotoCheckResult {
  projectId: string;
  photoHash: string;
  hasGps: boolean;
  lat: number | null;
  lng: number | null;
  inside: boolean | null; // null when the photo has no GPS position
  takenAt: string | null;
  device: string | null;
}

/** Sri Lanka's 25 districts, as the backend accepts them. */
export const SRI_LANKA_DISTRICTS = [
  'Ampara',
  'Anuradhapura',
  'Badulla',
  'Batticaloa',
  'Colombo',
  'Galle',
  'Gampaha',
  'Hambantota',
  'Jaffna',
  'Kalutara',
  'Kandy',
  'Kegalle',
  'Kilinochchi',
  'Kurunegala',
  'Mannar',
  'Matale',
  'Matara',
  'Monaragala',
  'Mullaitivu',
  'Nuwara Eliya',
  'Polonnaruwa',
  'Puttalam',
  'Ratnapura',
  'Trincomalee',
  'Vavuniya',
] as const;
