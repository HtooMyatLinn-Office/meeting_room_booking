import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../api/errors';

interface UseAsyncState<T> {
  data: T | null;
  error: string | null;
  isLoading: boolean;
  reload: () => Promise<T>;
  setData: (value: T | null) => void;
  clearError: () => void;
}

/**
 * Generic async loader with loading + error state.
 * `reload` rethrows so feature hooks can show success/error toasts.
 */
export function useAsync<T>(
  loader: () => Promise<T>,
  deps: readonly unknown[] = [],
): UseAsyncState<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await loader();
      setData(result);
      return result;
    } catch (err) {
      setError(getErrorMessage(err));
      setData(null);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, deps);

  const clearError = useCallback(() => setError(null), []);

  useEffect(() => {
    void reload().catch(() => undefined);
  }, [reload]);

  return {
    data,
    error,
    isLoading,
    reload,
    setData,
    clearError,
  };
}
