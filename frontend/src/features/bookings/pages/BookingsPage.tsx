import { useAuth } from '@/features/auth/context/AuthContext';
import { useBookings } from '../hooks/useBookings';
import { BookingReservationPanel } from '../components/BookingReservationPanel';
import { BookingList } from '../components/BookingList';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { PageHeader } from '@/shared/components/PageHeader';
import { Card } from '@/shared/ui';

export function BookingsPage() {
  const { user } = useAuth();
  const {
    bookings,
    userNameById,
    isLoading,
    error,
    clearError,
    createBooking,
    deleteBooking,
  } = useBookings();

  if (!user) {
    return null;
  }

  return (
    <main className="page page--wide page--booking">
      <PageHeader
        title="Reserve the room"
        subtitle="Pick a date, choose consecutive 30-minute slots, and confirm. Times display in your local timezone."
      />

      {isLoading ? (
        <LoadingSpinner label="Loading schedule…" />
      ) : (
        <>
          <BookingReservationPanel bookings={bookings} onSubmit={createBooking} />

          <Card title="Schedule" variant="elevated" className="panel--booking-list">
            <ErrorAlert message={error} onDismiss={clearError} />
            <BookingList
              bookings={bookings}
              currentUser={user}
              userNameById={userNameById}
              onDelete={deleteBooking}
            />
          </Card>
        </>
      )}
    </main>
  );
}
