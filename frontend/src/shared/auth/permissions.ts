import type { UserRole } from '../types';

export const USER_ROLE_OPTIONS: ReadonlyArray<{ value: UserRole; label: string }> = [
  { value: 'user', label: 'user' },
  { value: 'owner', label: 'owner' },
  { value: 'admin', label: 'admin' },
] as const;

export function isUserRole(value: string): value is UserRole {
  return value === 'admin' || value === 'owner' || value === 'user';
}

/** UI-only helpers. Server still enforces every permission. */
export function canManageUsers(role: UserRole): boolean {
  return role === 'admin';
}

export function canViewSummary(role: UserRole): boolean {
  return role === 'owner' || role === 'admin';
}

export function canDeleteAnyBooking(role: UserRole): boolean {
  return role === 'owner' || role === 'admin';
}

export function canDeleteBooking(
  actor: { id: string; role: UserRole },
  bookingUserId: string,
): boolean {
  return canDeleteAnyBooking(actor.role) || actor.id === bookingUserId;
}
