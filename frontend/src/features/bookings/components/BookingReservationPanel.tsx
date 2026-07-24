import { useState } from 'react';
import { useAuth } from '@/features/auth/context/AuthContext';
import { useBookingSlotSelection } from '../hooks/useBookingSlotSelection';
import { TimeSlotList } from './TimeSlotList';
import { BookingSummaryCard } from './BookingSummaryCard';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { getErrorMessage } from '@/shared/api/errors';
import { Button } from '@/shared/ui';
import type { Booking } from '@/shared/types';

interface BookingReservationPanelProps {
  bookings: Booking[];
  onSubmit: (input: { startTime: string; endTime: string }) => Promise<unknown>;
}

export function BookingReservationPanel({ bookings, onSubmit }: BookingReservationPanelProps) {
  const { user } = useAuth();
  const {
    dateKey,
    changeDate,
    phase,
    slots,
    validationMessage,
    summary,
    canConfirm,
    clearSelection,
    selectSlot,
    hasDurationLimit,
  } = useBookingSlotSelection(bookings, user?.role ?? 'user');

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleConfirm() {
    if (!summary?.startIso || !summary.endIso || !canConfirm) {
      return;
    }
    setSubmitError(null);
    setSubmitting(true);
    try {
      await onSubmit({ startTime: summary.startIso, endTime: summary.endIso });
      clearSelection();
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'Selected time slot is unavailable.'));
    } finally {
      setSubmitting(false);
    }
  }

  const endTimeHint = hasDurationLimit
    ? 'Select an end time. Bookings over 3 hours will be flagged before you confirm.'
    : 'Select an end time (green slots). No duration limit for admin.';

  return (
    <section className="reservation-panel">
      <div className="reservation-panel__toolbar">
        <label className="reservation-date">
          Date
          <input
            type="date"
            value={dateKey}
            onChange={(e) => changeDate(e.target.value)}
            disabled={submitting}
          />
        </label>
        <p className="reservation-hint">
          {phase === 'choosing-end'
            ? endTimeHint
            : 'Select a start time, then a valid end time.'}
        </p>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={clearSelection}
          disabled={submitting || (!summary && phase === 'idle')}
        >
          Clear
        </Button>
      </div>

      <div className="reservation-panel__body">
        <div className="reservation-panel__slots">
          <div className="slot-legend">
            <span className="legend legend--available">Available</span>
            <span className="legend legend--selected">Selected</span>
            <span className="legend legend--booked">Booked / Unavailable</span>
            <span className="legend legend--error">Validation error</span>
          </div>
          <TimeSlotList slots={slots} onSelect={selectSlot} />
        </div>

        <div className="reservation-panel__side">
          {summary ? (
            <BookingSummaryCard
              dateLabel={summary.dateLabel}
              startLabel={summary.startLabel}
              endLabel={summary.endLabel}
              durationLabel={summary.durationLabel}
              status={summary.status}
              ready={canConfirm}
              invalid={summary.hasError}
            />
          ) : (
            <article className="booking-summary booking-summary--empty">
              <h3>Booking summary</h3>
              <p className="muted">Pick a start time to begin your reservation.</p>
            </article>
          )}

          <ErrorAlert
            message={submitError ?? (summary ? validationMessage : null)}
            onDismiss={() => setSubmitError(null)}
          />

          <Button
            type="button"
            fullWidth
            size="lg"
            disabled={!canConfirm || submitting}
            onClick={() => void handleConfirm()}
          >
            {submitting ? 'Booking…' : 'Confirm booking'}
          </Button>
        </div>
      </div>
    </section>
  );
}
