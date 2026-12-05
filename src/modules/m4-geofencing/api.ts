import { apiRequest } from '@/shared/api/client';
import type { ModuleHealth, ProjectDetail } from './types';

const BASE = '/api/geofencing';

export function getHealth() {
  return apiRequest<ModuleHealth>(`${BASE}/health`);
}

/** The logged-in company's projects, newest first, with land boundary, documents and milestones. */
export function listMyProjects() {
  return apiRequest<ProjectDetail[]>(`${BASE}/projects/mine`);
}
