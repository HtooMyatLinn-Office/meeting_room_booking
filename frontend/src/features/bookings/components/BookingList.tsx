import { useState } from 'react';
import { formatDateTime } from '@/shared/utils';
import { canDeleteBooking } from '@/shared/auth/permissions';
import { EmptyState } from '@/shared/components/EmptyState';
import type { Booking, User } from '@/shared/types';

interface BookingListProps {
  bookings: Booking[];
  currentUser: User;
  userNameById: Map<string, string>;
  onDelete: (id: string) => Promise<unknown>;
}

/** Presentational list — delete logic/toasts live in useBookings. */
export function BookingList({
  bookings,
  currentUser,
  userNameById,
  onDelete,
}: BookingListProps) {
  const [pendingId, setPendingId] = useState<string | null>(null);

  if (bookings.length === 0) {
    return (
      <EmptyState
        title="No bookings yet"
        description="Create the first reservation for the meeting room."
      />
    );
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this booking? This cannot be undone.')) {
      return;
    }
    setPendingId(id);
    try {
      await onDelete(id);
    } catch {
      // Error toast handled by useBookings
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Start (UTC)</th>
            <th>End (UTC)</th>
            <th>Booked by</th>
            <th>Created (UTC)</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => {
            const canDelete = canDeleteBooking(currentUser, booking.userId);
            return (
              <tr key={booking.id}>
                <td>{formatDateTime(booking.startTime)}</td>
                <td>{formatDateTime(booking.endTime)}</td>
                <td>
                  {userNameById.get(booking.userId) ?? booking.userId}
                  {booking.userId === currentUser.id ? (
                    <span className="chip">you</span>
                  ) : null}
                </td>
                <td>{formatDateTime(booking.createdAt)}</td>
                <td className="data-table__actions">
                  {canDelete ? (
                    <button
                      type="button"
                      className="button-danger"
                      disabled={pendingId === booking.id}
                      onClick={() => void handleDelete(booking.id)}
                    >
                      {pendingId === booking.id ? 'Deleting…' : 'Delete'}
                    </button>
                  ) : (
                    <span className="muted">—</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
