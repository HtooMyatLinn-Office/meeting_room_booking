import { MAX_BOOKING_DURATION_MS, BOOKING_SLOT_MINUTES, addMinutes, parseLocalDateKey } from '@/shared/utils';

export type SlotVisualStatus = 'available' | 'selected' | 'booked' | 'conflict' | 'disabled';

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

/**
 * Valid exclusive end times after choosing a start.
 * Must be consecutive free 30-min steps, ≤ max duration, no booking overlap.
 */
export function getValidEndTimes(
  start: Date,
  bookings: readonly BookingInterval[],
): Date[] {
  const startMs = start.getTime();
  const ends: Date[] = [];

  for (
    let endMs = startMs + BOOKING_SLOT_MINUTES * 60_000;
    endMs - startMs <= MAX_BOOKING_DURATION_MS;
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

  if (endMs - startMs > MAX_BOOKING_DURATION_MS) {
    return 'Maximum booking duration is 3 hours.';
  }

  if ((endMs - startMs) % (BOOKING_SLOT_MINUTES * 60_000) !== 0) {
    return 'Bookings must use 30-minute intervals.';
  }

  if (rangeOverlapsAnyBooking(startMs, endMs, bookings)) {
    return 'This booking overlaps an existing reservation.';
  }

  return null;
}

export function getSlotVisualStatus(options: {
  slot: DaySlot;
  bookings: readonly BookingInterval[];
  selectionStart: Date | null;
  selectionEnd: Date | null;
  phase: 'idle' | 'choosing-end';
}): SlotVisualStatus {
  const { slot, bookings, selectionStart, selectionEnd, phase } = options;
  const slotStart = slot.start.getTime();
  const slotEnd = slot.end.getTime();

  if (isSlotBooked(slot, bookings)) {
    return 'booked';
  }

  if (selectionStart && selectionEnd) {
    const selStart = selectionStart.getTime();
    const selEnd = selectionEnd.getTime();
    if (slotStart >= selStart && slotEnd <= selEnd) {
      return 'selected';
    }
  }

  if (phase === 'choosing-end' && selectionStart && !selectionEnd) {
    const startMs = selectionStart.getTime();
    if (slotStart === startMs) {
      return 'selected';
    }

    const validEnds = getValidEndTimes(selectionStart, bookings).map((d) => d.getTime());
    if (validEnds.includes(slotEnd)) {
      return 'available';
    }

    if (slotStart > startMs) {
      return 'conflict';
    }

    return 'disabled';
  }

  return 'available';
}
