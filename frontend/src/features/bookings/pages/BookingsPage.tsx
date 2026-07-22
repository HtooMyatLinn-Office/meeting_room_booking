import { useAuth } from '@/features/auth/context/AuthContext';
import { useBookings } from '../hooks/useBookings';
import { BookingForm } from '../components/BookingForm';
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
    <main className="page page--wide">
      <PageHeader
        title="Bookings"
        subtitle="Single meeting room — overlaps are blocked; back-to-back is allowed."
      />

      <section className="panel">
        <h2>New booking</h2>
        <BookingForm onSubmit={createBooking} />
      </section>

      <section className="panel">
        <h2>All bookings</h2>
        <ErrorAlert message={error} onDismiss={clearError} />
        {isLoading ? (
          <LoadingSpinner label="Loading bookings…" />
        ) : (
          <BookingList
            bookings={bookings}
            currentUser={user}
            userNameById={userNameById}
            onDelete={deleteBooking}
          />
        )}
      </section>
    </main>
  );
}
