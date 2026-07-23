import { useCallback, useMemo, useState } from 'react';
import {
  buildDaySlots,
  getConsecutiveEndTimes,
  getSlotVisualStatus,
  isSlotBooked,
  isValidEndSlot,
  validateBookingRange,
  type DaySlot,
  type SlotVisualStatus,
} from '../utils/bookingSlots';
import { getMaxBookingDurationMs } from '@/shared/booking/bookingRules';
import { toApiIsoUtc, toLocalDateKey } from '@/shared/utils';
import type { Booking, UserRole } from '@/shared/types';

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
    case 'error':
      return 'Invalid';
    case 'unavailable':
      return 'Unavailable';
    default:
      return 'Available';
  }
}

export function useBookingSlotSelection(bookings: readonly Booking[], role: UserRole) {
  const maxDurationMs = useMemo(() => getMaxBookingDurationMs(role), [role]);
  const [dateKey, setDateKey] = useState(() => toLocalDateKey());
  const [selectionStart, setSelectionStart] = useState<Date | null>(null);
  const [selectionEnd, setSelectionEnd] = useState<Date | null>(null);

  const daySlots = useMemo(() => buildDaySlots(dateKey), [dateKey]);

  const validationMessage = useMemo(
    () => validateBookingRange(selectionStart, selectionEnd, bookings, maxDurationMs),
    [selectionStart, selectionEnd, bookings, maxDurationMs],
  );

  const selectionError =
    selectionStart && selectionEnd ? validationMessage : null;

  const slots: SlotViewModel[] = useMemo(
    () =>
      daySlots.map((slot) => {
        const status = getSlotVisualStatus({
          slot,
          bookings,
          selectionStart,
          selectionEnd,
          selectionError,
        });
        return { ...slot, status, statusLabel: statusLabel(status) };
      }),
    [daySlots, bookings, selectionStart, selectionEnd, selectionError],
  );

  const phase = selectionStart && !selectionEnd ? 'choosing-end' : 'idle';

  const clearSelection = useCallback(() => {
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
      if (isSlotBooked(slot, bookings)) {
        return;
      }

      if (selectionStart && slot.start.getTime() === selectionStart.getTime()) {
        clearSelection();
        return;
      }

      if (selectionStart && isValidEndSlot(slot, selectionStart, bookings)) {
        const match = getConsecutiveEndTimes(selectionStart, bookings).find(
          (end) => end.getTime() === slot.end.getTime(),
        );
        if (match) {
          setSelectionEnd(match);
          return;
        }
      }

      setSelectionStart(slot.start);
      setSelectionEnd(null);
    },
    [bookings, selectionStart, clearSelection],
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
      hasError: Boolean(selectionEnd && validationMessage),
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
    hasDurationLimit: maxDurationMs !== null,
  };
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
