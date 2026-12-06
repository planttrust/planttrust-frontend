/** Copied from planttrust-backend contracts/m1-users.md. Keep the two in sync. */
import type { Role, SessionUser } from '@/shared/auth/session';

/** What /register, /login and /me return: { id, role, name }. */
export type LoginResult = SessionUser;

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

export interface ModuleHealth {
  module: string;
  status: string;
}
