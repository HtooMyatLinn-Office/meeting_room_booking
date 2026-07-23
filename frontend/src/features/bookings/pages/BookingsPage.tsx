import { useAuth } from '@/features/auth/context/AuthContext';
import { useBookings } from '../hooks/useBookings';
import { BookingReservationPanel } from '../components/BookingReservationPanel';
import { BookingList } from '../components/BookingList';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { PageHeader } from '@/shared/components/PageHeader';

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
        subtitle="Pick a date, then choose consecutive 30-minute slots. Times show in your local timezone."
      />

      {isLoading ? (
        <LoadingSpinner label="Loading schedule…" />
      ) : (
        <>
          <BookingReservationPanel bookings={bookings} onSubmit={createBooking} />

          <section className="panel panel--booking-list">
            <h2>Schedule</h2>
            <ErrorAlert message={error} onDismiss={clearError} />
            <BookingList
              bookings={bookings}
              currentUser={user}
              userNameById={userNameById}
              onDelete={deleteBooking}
            />
          </section>
        </>
      )}
    </main>
  );
}
