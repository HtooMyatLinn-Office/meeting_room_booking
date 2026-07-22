import { useCallback } from 'react';
import { usersApi, type CreateUserInput } from '../api/usersApi';
import { useAsync } from '@/shared/hooks/useAsync';
import { getErrorMessage } from '@/shared/api/errors';
import { useNotification } from '@/shared/notifications/NotificationContext';
import type { UserRole } from '@/shared/types';

export function useUsers() {
  const { notifySuccess, notifyError } = useNotification();
  const usersQuery = useAsync(() => usersApi.list(), []);

  const createUser = useCallback(
    async (input: CreateUserInput) => {
      try {
        const created = await usersApi.create(input);
        notifySuccess(`Created user ${created.name}`);
        await usersQuery.reload();
        return created;
      } catch (err) {
        notifyError(getErrorMessage(err, 'Could not create user'));
        throw err;
      }
    },
    [usersQuery.reload, notifySuccess, notifyError],
  );

  const updateRole = useCallback(
    async (id: string, role: UserRole) => {
      try {
        const updated = await usersApi.updateRole(id, role);
        notifySuccess(`Updated role for ${updated.name}`);
        await usersQuery.reload();
        return updated;
      } catch (err) {
        notifyError(getErrorMessage(err, 'Could not update role'));
        throw err;
      }
    },
    [usersQuery.reload, notifySuccess, notifyError],
  );

  const deleteUser = useCallback(
    async (id: string) => {
      try {
        const result = await usersApi.remove(id);
        notifySuccess(
          `User deleted${
            result.deletedBookingsCount
              ? ` (${result.deletedBookingsCount} booking(s) removed)`
              : ''
          }`,
        );
        await usersQuery.reload();
        return result;
      } catch (err) {
        notifyError(getErrorMessage(err, 'Could not delete user'));
        throw err;
      }
    },
    [usersQuery.reload, notifySuccess, notifyError],
  );

  return {
    users: usersQuery.data ?? [],
    isLoading: usersQuery.isLoading,
    error: usersQuery.error,
    clearError: usersQuery.clearError,
    reload: usersQuery.reload,
    createUser,
    updateRole,
    deleteUser,
  };
}
