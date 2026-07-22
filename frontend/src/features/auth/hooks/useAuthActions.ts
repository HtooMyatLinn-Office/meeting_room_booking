import { useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/authApi';
import { useAsync } from '@/shared/hooks/useAsync';
import { getErrorMessage } from '@/shared/api/errors';
import { useNotification } from '@/shared/notifications/NotificationContext';
import type { User } from '@/shared/types';

/** Selectable accounts for the login picker (public endpoint). */
export function useSelectableUsers() {
  return useAsync(() => authApi.listUsers(), []);
}

/**
 * Auth actions for login UI — session restore lives in AuthProvider.
 * Keeps login side-effects (storage, toast) out of presentational components.
 */
export function useLoginActions() {
  const { login, error, clearError, isLoading } = useAuth();
  const { notifySuccess, notifyError } = useNotification();

  const signIn = useCallback(
    async (userId: string) => {
      try {
        await login(userId);
        notifySuccess('Signed in successfully');
      } catch (err) {
        notifyError(getErrorMessage(err, 'Login failed'));
        throw err;
      }
    },
    [login, notifySuccess, notifyError],
  );

  return useMemo(
    () => ({
      signIn,
      error,
      clearError,
      isLoading,
    }),
    [signIn, error, clearError, isLoading],
  );
}

export type { User };
