/** Copied from planttrust-backend contracts/m1-users.md. Keep the two in sync. */
import type { Role, SessionUser } from '@/shared/auth/session';

export interface UserSummary {
  id: string;
  role: Role;
  name: string;
  verified: boolean;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: Extract<Role, 'investor' | 'company'>;
}

/** The workspace picked on the login screen is sent as `role`; the backend checks the account matches it. */
export interface LoginInput {
  email: string;
  password: string;
  role: Role;
}

export type LoginResult = SessionUser;

export interface ModuleHealth {
  module: string;
  status: string;
}
