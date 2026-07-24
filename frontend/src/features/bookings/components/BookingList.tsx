import { useState } from 'react';
import { formatDate, formatTime, formatDuration } from '@/shared/utils';
import { canDeleteAnyBooking, canDeleteBooking } from '@/shared/auth/permissions';
import { EmptyState } from '@/shared/components/EmptyState';
import { Button } from '@/shared/ui';
import type { Booking, User } from '@/shared/types';

interface BookingListProps {
  bookings: Booking[];
  currentUser: User;
  userNameById: Map<string, string>;
  onDelete: (id: string) => Promise<unknown>;
}

/**
 * Booking list.
 * Regular users see date/time/status only (creator identity is private).
 * Owner/Admin may see who created the booking.
 */
export function BookingList({
  bookings,
  currentUser,
  userNameById,
  onDelete,
}: BookingListProps) {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const showCreator = canDeleteAnyBooking(currentUser.role);

  if (bookings.length === 0) {
    return (
      <EmptyState
        title="No bookings yet"
        description="Reserve a slot above to get started."
      />
    );
  }

  const sorted = [...bookings].sort(
    (a, b) => Date.parse(a.startTime) - Date.parse(b.startTime),
  );

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this booking? This cannot be undone.')) {
      return;
    }
    setPendingId(id);
    try {
      await onDelete(id);
    } catch {
      // toast from hook
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="booking-list">
      {sorted.map((booking) => {
        const canDelete = canDeleteBooking(currentUser, booking.userId);
        const isMine = booking.userId === currentUser.id;
        const now = Date.now();
        const start = Date.parse(booking.startTime);
        const end = Date.parse(booking.endTime);
        const status =
          end <= now ? 'Past' : start <= now && end > now ? 'In progress' : 'Upcoming';

        return (
          <article key={booking.id} className="booking-card">
            <div className="booking-card__main">
              <p className="booking-card__date">{formatDate(booking.startTime)}</p>
              <p className="booking-card__time">
                {formatTime(booking.startTime)} – {formatTime(booking.endTime)}
                <span className="booking-card__duration">
                  {formatDuration(booking.startTime, booking.endTime)}
                </span>
              </p>
              <div className="booking-card__meta">
                <span className={`status-pill status-pill--${status.toLowerCase().replace(' ', '-')}`}>
                  {status}
                </span>
                {showCreator ? (
                  <>
                    {isMine ? <span className="chip">you</span> : null}
                    <span className="muted">
                      {userNameById.get(booking.userId) ?? 'Unknown user'}
                    </span>
                  </>
                ) : null}
              </div>
            </div>
            <div className="booking-card__actions">
              {canDelete ? (
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  disabled={pendingId === booking.id}
                  onClick={() => void handleDelete(booking.id)}
                >
                  {pendingId === booking.id ? 'Deleting…' : 'Delete'}
                </Button>
              ) : null}
            </div>
          </article>
        );
      })}
    </div>
  );
}
