import { AppError } from '../errors/AppError';
import type { TimeInterval } from '../services/bookingOverlap';
import { UserRole } from '../types/roles';

/** Maximum reservation length for user and owner roles. */
export const MAX_BOOKING_DURATION_MS = 3 * 60 * 60 * 1000;

export const MAX_BOOKING_DURATION_MESSAGE = 'Maximum booking duration is 3 hours';

/**
 * Returns the max booking duration for a role, or `null` when unlimited (admin).
 */
export function getMaxBookingDurationMs(role: UserRole): number | null {
  if (role === UserRole.Admin) {
    return null;
  }
  return MAX_BOOKING_DURATION_MS;
}

/** Enforces role-based booking duration limits. */
export function assertValidBookingDuration(role: UserRole, interval: TimeInterval): void {
  const maxDurationMs = getMaxBookingDurationMs(role);
  if (maxDurationMs === null) {
    return;
  }

  const durationMs = interval.endTime.getTime() - interval.startTime.getTime();
  if (durationMs > maxDurationMs) {
    throw AppError.validation(MAX_BOOKING_DURATION_MESSAGE);
  }
}
