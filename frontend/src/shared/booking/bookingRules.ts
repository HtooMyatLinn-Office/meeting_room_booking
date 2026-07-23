import type { UserRole } from '../types';

/** Maximum reservation length for user and owner roles. */
export const MAX_BOOKING_DURATION_MS = 3 * 60 * 60 * 1000;

export const MAX_BOOKING_DURATION_MESSAGE = 'Maximum booking duration is 3 hours.';

/**
 * Returns the max booking duration for a role, or `null` when unlimited (admin).
 */
export function getMaxBookingDurationMs(role: UserRole): number | null {
  if (role === 'admin') {
    return null;
  }
  return MAX_BOOKING_DURATION_MS;
}

export function hasBookingDurationLimit(role: UserRole): boolean {
  return getMaxBookingDurationMs(role) !== null;
}
