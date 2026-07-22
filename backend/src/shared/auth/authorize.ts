import { AppError } from '../errors/AppError';
import type { AuthUser } from '../types/authUser';
import type { UserRole } from '../types/roles';
import { Permission, ROLE_PERMISSIONS } from './permissions';
import {
  anyPermissionDeniedMessage,
  permissionDeniedMessage,
} from './permissionMessages';

export function permissionsForRole(role: UserRole): readonly Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return permissionsForRole(role).includes(permission);
}

export function hasAnyPermission(role: UserRole, permissions: readonly Permission[]): boolean {
  return permissions.some((permission) => hasPermission(role, permission));
}

export function assertPermission(user: AuthUser, permission: Permission): void {
  if (!hasPermission(user.role, permission)) {
    throw AppError.forbidden(permissionDeniedMessage(permission));
  }
}

export function assertAnyPermission(user: AuthUser, permissions: readonly Permission[]): void {
  if (!hasAnyPermission(user.role, permissions)) {
    throw AppError.forbidden(anyPermissionDeniedMessage(permissions));
  }
}

/**
 * Resource-level delete rule:
 * - booking:delete:any → may delete any booking
 * - booking:delete:own → may delete only bookings they created
 */
export function canDeleteBooking(actor: AuthUser, bookingOwnerId: string): boolean {
  if (hasPermission(actor.role, Permission.BookingDeleteAny)) {
    return true;
  }
  return (
    hasPermission(actor.role, Permission.BookingDeleteOwn) && actor.id === bookingOwnerId
  );
}

export function assertCanDeleteBooking(actor: AuthUser, bookingOwnerId: string): void {
  if (!canDeleteBooking(actor, bookingOwnerId)) {
    throw AppError.forbidden('You can only delete your own bookings.');
  }
}
