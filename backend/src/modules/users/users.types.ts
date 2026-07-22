import type { Types } from 'mongoose';
import type { UserRole } from '../../shared/types/roles';

/**
 * Domain User entity (API / service layer).
 * `id` maps from MongoDB `_id`.
 */
export interface User {
  id: string;
  name: string;
  role: UserRole;
}

/**
 * Persistence shape for a User document (before lean/transform).
 */
export interface UserDocument {
  _id: Types.ObjectId;
  name: string;
  role: UserRole;
}

/** Fields required to create a user (admin use-case). */
export interface CreateUserInput {
  name: string;
  role: UserRole;
}

/** Fields required to change a user's role (admin use-case). */
export interface UpdateUserRoleInput {
  role: UserRole;
}
