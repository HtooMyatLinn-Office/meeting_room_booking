import { useCallback } from 'react';
import { summaryApi } from '../api/summaryApi';
import { useAsync } from '@/shared/hooks/useAsync';
import { getErrorMessage } from '@/shared/api/errors';
import { useNotification } from '@/shared/notifications/NotificationContext';

export function useSummary() {
  const { notifyError, notifySuccess } = useNotification();
  const query = useAsync(() => summaryApi.getReport(), []);

  const reload = useCallback(async () => {
    try {
      await query.reload();
      notifySuccess('Summary refreshed');
    } catch (err) {
      notifyError(getErrorMessage(err, 'Could not refresh summary'));
    }
  }, [query.reload, notifySuccess, notifyError]);

  return {
    report: query.data,
    isLoading: query.isLoading,
    error: query.error,
    clearError: query.clearError,
    reload,
  };
}
