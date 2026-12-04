import { ApiError, apiRequest } from '../api/client';
import type { SessionUser } from './session';

/**
 * Asks the backend who is logged in, and tells "nobody" apart from "couldn't ask":
 * - the user, when the session is valid
 * - null, only when the backend answers 401 (nobody is logged in)
 * - undefined, when the check itself failed (network error, 429, 5xx), so the caller can keep
 *   what it had instead of wrongly showing the user as logged out
 */
export async function whoIsLoggedIn(): Promise<SessionUser | null | undefined> {
  try {
    return await apiRequest<SessionUser>('/api/users/me');
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return null;
    return undefined;
  }
}
