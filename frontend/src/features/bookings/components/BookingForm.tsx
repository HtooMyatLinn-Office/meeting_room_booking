import { useState, type FormEvent } from 'react';
import { defaultLocalDateTime, localInputToIsoUtc } from '@/shared/utils';
import { getErrorMessage } from '@/shared/api/errors';
import { ErrorAlert } from '@/shared/components/ErrorAlert';

interface BookingFormProps {
  onSubmit: (input: { startTime: string; endTime: string }) => Promise<unknown>;
}

/** Presentational form — mutation + toasts live in useBookings. */
export function BookingForm({ onSubmit }: BookingFormProps) {
  const [startLocal, setStartLocal] = useState(defaultLocalDateTime(1));
  const [endLocal, setEndLocal] = useState(defaultLocalDateTime(2));
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    try {
      const startTime = localInputToIsoUtc(startLocal);
      const endTime = localInputToIsoUtc(endLocal);
      if (!(Date.parse(startTime) < Date.parse(endTime))) {
        setError('Start time must be before end time.');
        return;
      }

      setSubmitting(true);
      await onSubmit({ startTime, endTime });
      setStartLocal(defaultLocalDateTime(1));
      setEndLocal(defaultLocalDateTime(2));
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create booking'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="stack-form" onSubmit={(e) => void handleSubmit(e)}>
      <ErrorAlert message={error} onDismiss={() => setError(null)} />
      <div className="form-grid">
        <label>
          Start (converted to UTC for the API)
          <input
            type="datetime-local"
            value={startLocal}
            onChange={(e) => setStartLocal(e.target.value)}
            required
            disabled={submitting}
          />
        </label>
        <label>
          End (converted to UTC for the API)
          <input
            type="datetime-local"
            value={endLocal}
            onChange={(e) => setEndLocal(e.target.value)}
            required
            disabled={submitting}
          />
        </label>
      </div>
      <button type="submit" disabled={submitting}>
        {submitting ? 'Creating…' : 'Create booking'}
      </button>
    </form>
  );
}
