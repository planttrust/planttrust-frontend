import { apiRequest } from '@/shared/api/client';
import type {
  LatLng,
  LocationCheck,
  ModuleHealth,
  PhotoCheckResult,
  ProjectDetail,
  RegisterProjectInput,
} from './types';

const BASE = '/api/geofencing';

export function getHealth() {
  return apiRequest<ModuleHealth>(`${BASE}/health`);
}

/** The logged-in company's projects, newest first, with land boundary, documents and milestones. */
export function listMyProjects(signal?: AbortSignal) {
  return apiRequest<ProjectDetail[]>(`${BASE}/projects/mine`, { signal });
}

/** Registers a project for the logged-in company. The backend anchors it with M5. */
export function registerProject(input: RegisterProjectInput) {
  return apiRequest<ProjectDetail>(`${BASE}/projects`, { method: 'POST', body: input });
}

/** Whether a point is inside a project's land boundary. */
export function checkLocation(projectId: string, point: LatLng) {
  return apiRequest<LocationCheck>(`${BASE}/check`, {
    method: 'POST',
    body: { projectId, ...point },
  });
}

/** Whether a JPEG's GPS position is inside one of the company's own projects. */
export function checkPhoto(projectId: string, photo: File) {
  const body = new FormData();
  body.set('projectId', projectId);
  body.set('photo', photo);
  return apiRequest<PhotoCheckResult>(`${BASE}/photos/check`, { method: 'POST', body });
}
