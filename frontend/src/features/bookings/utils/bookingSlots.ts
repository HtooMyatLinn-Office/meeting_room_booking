import { MAX_BOOKING_DURATION_MESSAGE } from '@/shared/booking/bookingRules';
import { BOOKING_SLOT_MINUTES, addMinutes, parseLocalDateKey } from '@/shared/utils';

export type SlotVisualStatus =
  | 'available'
  | 'selected'
  | 'booked'
  | 'unavailable'
  | 'error';

export interface DaySlot {
  /** Inclusive start of this 30-minute slot (local Date). */
  start: Date;
  /** Exclusive end of this 30-minute slot (local Date). */
  end: Date;
  id: string;
  label: string;
}

export interface BookingInterval {
  startTime: string;
  endTime: string;
}

/** Half-open overlap: [aStart, aEnd) vs [bStart, bEnd). Back-to-back allowed. */
export function intervalsOverlap(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number,
): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export function rangeOverlapsAnyBooking(
  startMs: number,
  endMs: number,
  bookings: readonly BookingInterval[],
): boolean {
  return bookings.some((booking) =>
    intervalsOverlap(startMs, endMs, Date.parse(booking.startTime), Date.parse(booking.endTime)),
  );
}

export function isSlotBooked(slot: DaySlot, bookings: readonly BookingInterval[]): boolean {
  return rangeOverlapsAnyBooking(slot.start.getTime(), slot.end.getTime(), bookings);
}

/** Build 30-minute slots for a local calendar day (00:00–24:00). */
export function buildDaySlots(dateKey: string): DaySlot[] {
  const dayStart = parseLocalDateKey(dateKey);
  const slots: DaySlot[] = [];
  const totalSlots = (24 * 60) / BOOKING_SLOT_MINUTES;

  for (let i = 0; i < totalSlots; i += 1) {
    const start = addMinutes(dayStart, i * BOOKING_SLOT_MINUTES);
    const end = addMinutes(start, BOOKING_SLOT_MINUTES);
    slots.push({
      start,
      end,
      id: start.toISOString(),
      label: new Intl.DateTimeFormat(undefined, {
        hour: 'numeric',
        minute: '2-digit',
      }).format(start),
    });
  }

  return slots;
}

function endOfLocalDay(start: Date): number {
  const dayStart = new Date(start);
  dayStart.setHours(0, 0, 0, 0);
  return dayStart.getTime() + 24 * 60 * 60 * 1000;
}

/**
 * Consecutive exclusive end times after a start — stops at first overlap or end of day.
 * Does not apply role-based duration limits (validated after selection).
 */
export function getConsecutiveEndTimes(
  start: Date,
  bookings: readonly BookingInterval[],
): Date[] {
  const startMs = start.getTime();
  const dayEndMs = endOfLocalDay(start);
  const ends: Date[] = [];

  for (
    let endMs = startMs + BOOKING_SLOT_MINUTES * 60_000;
    endMs <= dayEndMs;
    endMs += BOOKING_SLOT_MINUTES * 60_000
  ) {
    if (rangeOverlapsAnyBooking(startMs, endMs, bookings)) {
      break;
    }
    ends.push(new Date(endMs));
  }

  return ends;
}

export function validateBookingRange(
  start: Date | null,
  end: Date | null,
  bookings: readonly BookingInterval[],
  maxDurationMs: number | null,
): string | null {
  if (!start && !end) {
    return null;
  }
  if (start && !end) {
    return 'Select an end time to complete your reservation.';
  }
  if (!start || !end) {
    return 'Select a start time and an end time.';
  }

  const startMs = start.getTime();
  const endMs = end.getTime();

  if (!(startMs < endMs)) {
    return 'End time must be after start time.';
  }

  if (maxDurationMs !== null && endMs - startMs > maxDurationMs) {
    return MAX_BOOKING_DURATION_MESSAGE;
  }

  if ((endMs - startMs) % (BOOKING_SLOT_MINUTES * 60_000) !== 0) {
    return 'Bookings must use 30-minute intervals.';
  }

  if (rangeOverlapsAnyBooking(startMs, endMs, bookings)) {
    return 'This booking overlaps an existing reservation.';
  }

  return null;
}

function isInSelectedRange(
  slot: DaySlot,
  selectionStart: Date,
  selectionEnd: Date,
): boolean {
  const slotStart = slot.start.getTime();
  const slotEnd = slot.end.getTime();
  const selStart = selectionStart.getTime();
  const selEnd = selectionEnd.getTime();
  return slotStart >= selStart && slotEnd <= selEnd;
}

export function getSlotVisualStatus(options: {
  slot: DaySlot;
  bookings: readonly BookingInterval[];
  selectionStart: Date | null;
  selectionEnd: Date | null;
  /** Set when start + end are chosen and the range fails validation. */
  selectionError: string | null;
}): SlotVisualStatus {
  const { slot, bookings, selectionStart, selectionEnd, selectionError } = options;
  const slotStart = slot.start.getTime();
  const slotEnd = slot.end.getTime();

  if (isSlotBooked(slot, bookings)) {
    return 'booked';
  }

  if (selectionStart && selectionEnd && isInSelectedRange(slot, selectionStart, selectionEnd)) {
    return selectionError ? 'error' : 'selected';
  }

  if (selectionStart && !selectionEnd) {
    const startMs = selectionStart.getTime();
    if (slotStart === startMs) {
      return 'selected';
    }

    const validEnds = getConsecutiveEndTimes(selectionStart, bookings).map((d) => d.getTime());
    if (validEnds.includes(slotEnd)) {
      return 'available';
    }

    if (slotStart > startMs) {
      return 'unavailable';
    }

    return 'unavailable';
  }

  if (selectionStart && selectionEnd && selectionError) {
    const startMs = selectionStart.getTime();
    const validEnds = getConsecutiveEndTimes(selectionStart, bookings).map((d) => d.getTime());
    if (validEnds.includes(slotEnd)) {
      return 'available';
    }
    if (slotStart > startMs) {
      return 'unavailable';
    }
  }

  return 'available';
}

export function isValidEndSlot(
  slot: DaySlot,
  selectionStart: Date,
  bookings: readonly BookingInterval[],
): boolean {
  return getConsecutiveEndTimes(selectionStart, bookings).some(
    (end) => end.getTime() === slot.end.getTime(),
  );
}
