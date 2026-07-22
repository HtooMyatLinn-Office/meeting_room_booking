import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authApi } from '../api/authApi';
import { getStoredUserId, setStoredUserId } from '@/shared/api/session';
import { getErrorMessage } from '@/shared/api/errors';
import type { User } from '@/shared/types';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  login: (userId: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Session state only — API calls go through authApi (Axios).
 * Login success toasts are handled by useLoginActions.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      const storedId = getStoredUserId();
      if (!storedId) {
        if (!cancelled) {
          setIsLoading(false);
        }
        return;
      }

      try {
        const current = await authApi.me();
        if (!cancelled) {
          setUser(current);
          setStoredUserId(current.id);
        }
      } catch (err) {
        setStoredUserId(null);
        if (!cancelled) {
          setUser(null);
          setError(getErrorMessage(err, 'Session expired. Please sign in again.'));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (userId: string) => {
    setError(null);
    await authApi.login(userId);
    setStoredUserId(userId);
    const current = await authApi.me();
    setUser(current);
  }, []);

  const logout = useCallback(() => {
    setStoredUserId(null);
    setUser(null);
    setError(null);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo(
    () => ({ user, isLoading, error, login, logout, clearError }),
    [user, isLoading, error, login, logout, clearError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
