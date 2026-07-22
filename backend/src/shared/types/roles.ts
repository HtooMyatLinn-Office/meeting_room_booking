/**
 * Application roles from the assignment brief.
 * Stored as lowercase strings in MongoDB for stable API/DB values.
 */
export enum UserRole {
  Admin = 'admin',
  Owner = 'owner',
  User = 'user',
}

/** All valid role values — useful for Mongoose enum arrays and runtime checks. */
export const USER_ROLES: readonly UserRole[] = [
  UserRole.Admin,
  UserRole.Owner,
  UserRole.User,
] as const;

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && (USER_ROLES as readonly string[]).includes(value);
}
