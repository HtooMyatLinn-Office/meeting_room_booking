import { AppError } from '../errors/AppError';
import { isStrictlyBefore } from '../utils/time';

/**
 * Half-open time interval [startTime, endTime).
 * End is exclusive for overlap purposes so back-to-back bookings are allowed.
 */
export interface TimeInterval {
  startTime: Date;
  endTime: Date;
}

export interface OverlapConflictDetails {
  conflictingBookingId?: string;
  conflictingStartTime: string;
  conflictingEndTime: string;
  candidateStartTime: string;
  candidateEndTime: string;
}

/**
 * Returns true when two intervals share any positive-duration time.
 *
 * Algorithm (half-open):
 *   overlap ⇔ A.start < B.end AND B.start < A.end
 *
 * Cases:
 * - identical ranges     → true
 * - partial overlap      → true
 * - one inside the other → true
 * - back-to-back (A.end === B.start) → false (B.start < A.end is false)
 */
export function intervalsOverlap(a: TimeInterval, b: TimeInterval): boolean {
  return a.startTime.getTime() < b.endTime.getTime() && b.startTime.getTime() < a.endTime.getTime();
}

/** Ensures startTime is strictly before endTime. */
export function assertValidInterval(interval: TimeInterval): void {
  if (!(interval.startTime instanceof Date) || Number.isNaN(interval.startTime.getTime())) {
    throw AppError.validation('startTime must be a valid UTC datetime');
  }
  if (!(interval.endTime instanceof Date) || Number.isNaN(interval.endTime.getTime())) {
    throw AppError.validation('endTime must be a valid UTC datetime');
  }
  if (!isStrictlyBefore(interval.startTime, interval.endTime)) {
    throw AppError.validation('startTime must be before endTime');
  }
}

/**
 * Reusable overlap validation service.
 * Callers supply a finder so this stays free of Mongoose / HTTP concerns.
 */
export const bookingOverlapService = {
  intervalsOverlap,
  assertValidInterval,

  assertNoOverlap(
    candidate: TimeInterval,
    conflicting: (TimeInterval & { id?: string }) | null,
  ): void {
    assertValidInterval(candidate);

    if (!conflicting) {
      return;
    }

    if (!intervalsOverlap(candidate, conflicting)) {
      return;
    }

    const details: OverlapConflictDetails = {
      conflictingBookingId: conflicting.id,
      conflictingStartTime: conflicting.startTime.toISOString(),
      conflictingEndTime: conflicting.endTime.toISOString(),
      candidateStartTime: candidate.startTime.toISOString(),
      candidateEndTime: candidate.endTime.toISOString(),
    };

    throw AppError.bookingOverlap(
      `This booking overlaps an existing reservation (${details.conflictingStartTime} → ${details.conflictingEndTime}). Back-to-back times are allowed; overlapping times are not.`,
      details,
    );
  },
};
