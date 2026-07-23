import { useCallback, useMemo } from 'react';
import { authApi } from '@/features/auth/api/authApi';
import { bookingsApi, type CreateBookingInput } from '../api/bookingsApi';
import { useAsync } from '@/shared/hooks/useAsync';
import { getErrorMessage } from '@/shared/api/errors';
import { useNotification } from '@/shared/notifications/NotificationContext';
import { useAuth } from '@/features/auth/context/AuthContext';
import { canDeleteAnyBooking } from '@/shared/auth/permissions';

export function useBookings() {
  const { user } = useAuth();
  const { notifySuccess, notifyError } = useNotification();
  const bookingsQuery = useAsync(() => bookingsApi.list(), []);

  const needsCreatorNames = Boolean(user && canDeleteAnyBooking(user.role));
  const usersQuery = useAsync(
    () => (needsCreatorNames ? authApi.listUsers() : Promise.resolve([])),
    [needsCreatorNames],
  );

  const userNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const entry of usersQuery.data ?? []) {
      map.set(entry.id, entry.name);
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
    isLoading: bookingsQuery.isLoading || (needsCreatorNames && usersQuery.isLoading),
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
