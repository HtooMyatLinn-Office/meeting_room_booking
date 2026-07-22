import type { UserRole } from './roles';

/** Authenticated principal attached to Express requests after DB lookup. */
export interface AuthUser {
  id: string;
  name: string;
  role: UserRole;
}
