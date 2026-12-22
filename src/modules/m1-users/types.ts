/** Copied from planttrust-backend contracts/m1-users.md. Keep the two in sync. */
import type { Role, SessionUser } from '@/shared/auth/session';

/** What /register and /login return. /me returns more: see SessionUser. */
export type LoginResult = Pick<SessionUser, 'id' | 'role' | 'name'>;

/** The workspace picked on the login screen is sent as `role`. */
export interface LoginInput {
  email: string;
  password: string;
  role: Role;
}

/** Required when signing up as a company. */
export interface CompanyDetails {
  companyName: string;
  registrationNumber: string;
  contactEmail: string;
}

/** Sign-up: investors send the basics, companies also send their company details. */
export type RegisterInput =
  | { role: 'investor'; name: string; email: string; password: string }
  | { role: 'company'; name: string; email: string; password: string; company: CompanyDetails };

/** POST /password/reset: the token from the emailed link and the new password. */
export interface ResetPasswordInput {
  token: string;
  newPassword: string;
}

export type DocumentType = 'BUSINESS_REGISTRATION' | 'LAND_DEED' | 'OTHER';

/** processing → read (text found), needs_review (little or no text) or failed (the reader crashed). */
export type DocumentStatus = 'processing' | 'read' | 'needs_review' | 'failed';

/** A company document, as POST /documents and GET /documents return it. */
export interface DocumentView {
  id: string;
  documentType: DocumentType;
  originalName: string;
  mimeType: 'image/jpeg' | 'image/png' | 'application/pdf';
  sizeBytes: number;
  fileHash: string;
  status: DocumentStatus;
  anchorId: string | null;
  uploadedAt: string;
  processedAt: string | null;
}

/** GET /documents/:id: also the text that was read. */
export interface DocumentDetail extends DocumentView {
  ocrText: string | null;
  /** 0–100 for images; null for text taken from a PDF. */
  ocrConfidence: number | null;
}

export interface ModuleHealth {
  module: string;
  status: string;
}
