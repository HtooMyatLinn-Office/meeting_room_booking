import { UserRole } from '../types/roles';

/**
 * Fine-grained permissions enforced on the backend only.
 * Frontend may hide UI, but never grants access.
 */
export const Permission = {
  BookingCreate: 'booking:create',
  BookingView: 'booking:view',
  BookingDeleteOwn: 'booking:delete:own',
  BookingDeleteAny: 'booking:delete:any',
  BookingSummary: 'booking:summary',
  BookingGrouped: 'booking:grouped',
  UserCreate: 'user:create',
  UserView: 'user:view',
  UserDelete: 'user:delete',
  UserUpdateRole: 'user:update-role',
} as const;

export type Permission = (typeof Permission)[keyof typeof Permission];

const ALL_PERMISSIONS: readonly Permission[] = Object.values(Permission);

/**
 * Role → permission map.
 * Admin inherits every permission ("everything").
 */
export const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  [UserRole.User]: [
    Permission.BookingCreate,
    Permission.BookingView,
    Permission.BookingDeleteOwn,
  ],
  [UserRole.Owner]: [
    Permission.BookingCreate,
    Permission.BookingView,
    Permission.BookingDeleteOwn,
    Permission.BookingDeleteAny,
    Permission.BookingSummary,
    Permission.BookingGrouped,
  ],
  [UserRole.Admin]: ALL_PERMISSIONS,
};
