import { useCallback, useMemo, useState } from 'react';
import {
  buildDaySlots,
  getSlotVisualStatus,
  getValidEndTimes,
  validateBookingRange,
  type DaySlot,
  type SlotVisualStatus,
} from '../utils/bookingSlots';
import { toApiIsoUtc, toLocalDateKey } from '@/shared/utils';
import type { Booking } from '@/shared/types';

export interface SlotViewModel extends DaySlot {
  status: SlotVisualStatus;
  statusLabel: string;
}

function statusLabel(status: SlotVisualStatus): string {
  switch (status) {
    case 'booked':
      return 'Booked';
    case 'selected':
      return 'Selected';
    case 'conflict':
      return 'Conflict';
    case 'disabled':
      return '—';
    default:
      return 'Available';
  }
}

export function useBookingSlotSelection(bookings: readonly Booking[]) {
  const [dateKey, setDateKey] = useState(() => toLocalDateKey());
  const [phase, setPhase] = useState<'idle' | 'choosing-end'>('idle');
  const [selectionStart, setSelectionStart] = useState<Date | null>(null);
  const [selectionEnd, setSelectionEnd] = useState<Date | null>(null);

  const daySlots = useMemo(() => buildDaySlots(dateKey), [dateKey]);

  const slots: SlotViewModel[] = useMemo(
    () =>
      daySlots.map((slot) => {
        const status = getSlotVisualStatus({
          slot,
          bookings,
          selectionStart,
          selectionEnd,
          phase,
        });
        return { ...slot, status, statusLabel: statusLabel(status) };
      }),
    [daySlots, bookings, selectionStart, selectionEnd, phase],
  );

  const validationMessage = useMemo(
    () => validateBookingRange(selectionStart, selectionEnd, bookings),
    [selectionStart, selectionEnd, bookings],
  );

  const clearSelection = useCallback(() => {
    setPhase('idle');
    setSelectionStart(null);
    setSelectionEnd(null);
  }, []);

  const changeDate = useCallback(
    (nextKey: string) => {
      setDateKey(nextKey);
      clearSelection();
    },
    [clearSelection],
  );

  const selectSlot = useCallback(
    (slot: DaySlot) => {
      const booked = getSlotVisualStatus({
        slot,
        bookings,
        selectionStart: null,
        selectionEnd: null,
        phase: 'idle',
      });
      // Recompute with current phase for interaction rules
      const visual = getSlotVisualStatus({
        slot,
        bookings,
        selectionStart,
        selectionEnd,
        phase,
      });

      if (visual === 'booked') {
        return;
      }

      if (phase === 'idle') {
        if (booked === 'booked' || isStartBlocked(slot, bookings)) {
          return;
        }
        setSelectionStart(slot.start);
        setSelectionEnd(null);
        setPhase('choosing-end');
        return;
      }

      // choosing-end
      if (!selectionStart) {
        setSelectionStart(slot.start);
        setSelectionEnd(null);
        return;
      }

      // Clicking start again clears
      if (slot.start.getTime() === selectionStart.getTime()) {
        clearSelection();
        return;
      }

      const validEnds = getValidEndTimes(selectionStart, bookings);
      const match = validEnds.find((end) => end.getTime() === slot.end.getTime());
      if (match) {
        setSelectionEnd(match);
        setPhase('idle');
        return;
      }

      // Allow restarting from a new available start
      if (!isStartBlocked(slot, bookings)) {
        setSelectionStart(slot.start);
        setSelectionEnd(null);
        setPhase('choosing-end');
      }
    },
    [bookings, phase, selectionStart, selectionEnd, clearSelection],
  );

  const canConfirm =
    Boolean(selectionStart && selectionEnd) && validationMessage === null;

  const summary = useMemo(() => {
    if (!selectionStart) {
      return null;
    }
    return {
      dateLabel: new Intl.DateTimeFormat(undefined, { dateStyle: 'full' }).format(selectionStart),
      startLabel: new Intl.DateTimeFormat(undefined, {
        hour: 'numeric',
        minute: '2-digit',
      }).format(selectionStart),
      endLabel: selectionEnd
        ? new Intl.DateTimeFormat(undefined, {
            hour: 'numeric',
            minute: '2-digit',
          }).format(selectionEnd)
        : '—',
      durationLabel:
        selectionStart && selectionEnd
          ? formatDurationMs(selectionEnd.getTime() - selectionStart.getTime())
          : '—',
      status: selectionEnd
        ? validationMessage
          ? 'Invalid'
          : 'Ready to book'
        : 'Selecting end time',
      startIso: toApiIsoUtc(selectionStart),
      endIso: selectionEnd ? toApiIsoUtc(selectionEnd) : null,
    };
  }, [selectionStart, selectionEnd, validationMessage]);

  return {
    dateKey,
    changeDate,
    phase,
    slots,
    selectionStart,
    selectionEnd,
    validationMessage,
    summary,
    canConfirm,
    clearSelection,
    selectSlot,
  };
}

function isStartBlocked(slot: DaySlot, bookings: readonly Booking[]): boolean {
  return getSlotVisualStatus({
    slot,
    bookings,
    selectionStart: null,
    selectionEnd: null,
    phase: 'idle',
  }) === 'booked';
}

function formatDurationMs(ms: number): string {
  const totalMinutes = Math.round(ms / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) {
    return `${minutes} min`;
  }
  if (minutes === 0) {
    return hours === 1 ? '1 hour' : `${hours} hours`;
  }
  return `${hours}h ${minutes}m`;
}
