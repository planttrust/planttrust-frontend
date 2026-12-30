import { apiRequest, apiUpload } from '@/shared/api/client';
import type {
  DocumentDetail,
  DocumentType,
  DocumentView,
  LoginInput,
  LoginResult,
  ModuleHealth,
  RegisterInput,
  ResetPasswordInput,
} from './types';

const BASE = '/api/users';

export function getHealth() {
  return apiRequest<ModuleHealth>(`${BASE}/health`);
}

/**
 * The backend checks the password and sets the httpOnly login cookie. After this succeeds,
 * call refresh() from useAuth() so the whole app knows who is logged in.
 */
export function login(input: LoginInput) {
  return apiRequest<LoginResult>(`${BASE}/login`, { method: 'POST', body: input });
}

export function register(input: RegisterInput) {
  return apiRequest<LoginResult>(`${BASE}/register`, { method: 'POST', body: input });
}

/** Always succeeds for a valid email, whether or not it has an account. */
export function forgotPassword(email: string) {
  return apiRequest<null>(`${BASE}/password/forgot`, { method: 'POST', body: { email } });
}

export function resetPassword(input: ResetPasswordInput) {
  return apiRequest<null>(`${BASE}/password/reset`, { method: 'POST', body: input });
}

/** Emails the logged-in user a new 6-digit code (also "Resend code"). */
export function sendVerificationCode() {
  return apiRequest<null>(`${BASE}/verify-email/send`, { method: 'POST' });
}

export function verifyEmail(code: string) {
  return apiRequest<null>(`${BASE}/verify-email`, { method: 'POST', body: { code } });
}

export function listDocuments(signal?: AbortSignal) {
  return apiRequest<DocumentView[]>(`${BASE}/documents`, { signal });
}

export function getDocument(id: string) {
  return apiRequest<DocumentDetail>(`${BASE}/documents/${encodeURIComponent(id)}`);
}

/** Uploads one company document. `onProgress` gets 0 to 1 while the file is sent. */
export function uploadDocument(
  file: File,
  documentType: DocumentType,
  onProgress?: (fraction: number) => void,
) {
  const form = new FormData();
  form.append('documentType', documentType);
  form.append('file', file);
  return apiUpload<DocumentView>(`${BASE}/documents`, form, onProgress);
}
