import { useCallback, useMemo } from 'react';
import { authApi } from '@/features/auth/api/authApi';
import { bookingsApi, type CreateBookingInput } from '../api/bookingsApi';
import { useAsync } from '@/shared/hooks/useAsync';
import { getErrorMessage } from '@/shared/api/errors';
import { useNotification } from '@/shared/notifications/NotificationContext';

export function useBookings() {
  const { notifySuccess, notifyError } = useNotification();
  const bookingsQuery = useAsync(() => bookingsApi.list(), []);
  const usersQuery = useAsync(() => authApi.listUsers(), []);

  const userNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const user of usersQuery.data ?? []) {
      map.set(user.id, user.name);
    }
    return map;
  }, [usersQuery.data]);

  const createBooking = useCallback(
    async (input: CreateBookingInput) => {
      try {
        const created = await bookingsApi.create(input);
        notifySuccess('Booking created');
        await bookingsQuery.reload();
        return created;
      } catch (err) {
        notifyError(getErrorMessage(err, 'Could not create booking'));
        throw err;
      }
    },
    [bookingsQuery.reload, notifySuccess, notifyError],
  );

  const deleteBooking = useCallback(
    async (id: string) => {
      try {
        const deleted = await bookingsApi.remove(id);
        notifySuccess('Booking deleted');
        await bookingsQuery.reload();
        return deleted;
      } catch (err) {
        notifyError(getErrorMessage(err, 'Could not delete booking'));
        throw err;
      }
    },
    [bookingsQuery.reload, notifySuccess, notifyError],
  );

  return {
    bookings: bookingsQuery.data ?? [],
    userNameById,
    isLoading: bookingsQuery.isLoading || usersQuery.isLoading,
    error: bookingsQuery.error ?? usersQuery.error,
    clearError: () => {
      bookingsQuery.clearError();
      usersQuery.clearError();
    },
    reload: bookingsQuery.reload,
    createBooking,
    deleteBooking,
  };
}
