/** The same four roles as the backend (planttrust-backend src/shared/auth.ts). */
export type Role = 'investor' | 'company' | 'admin' | 'regulator';

/** A company's review status (stored as companies.kycStatus in the backend). */
export type ApplicationStatus = 'pending' | 'changes_required' | 'approved' | 'rejected';

/** What GET /api/users/me returns for the logged-in user. */
export interface SessionUser {
  id: string;
  role: Role;
  name: string;
  /** False until the 6-digit email code is entered. */
  emailVerified: boolean;
  /** Only for company accounts. */
  company?: {
    companyName: string;
    registrationNumber: string;
    applicationStatus: ApplicationStatus;
  };
}
