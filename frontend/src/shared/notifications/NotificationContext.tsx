import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type NotificationTone = 'success' | 'error' | 'info';

export interface Notification {
  id: string;
  message: string;
  tone: NotificationTone;
}

interface NotificationContextValue {
  notifications: Notification[];
  notifySuccess: (message: string) => void;
  notifyError: (message: string) => void;
  notifyInfo: (message: string) => void;
  dismiss: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

let notificationCounter = 0;

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const dismiss = useCallback((id: string) => {
    setNotifications((current) => current.filter((item) => item.id !== id));
  }, []);

  const push = useCallback(
    (message: string, tone: NotificationTone) => {
      const id = `toast-${Date.now()}-${notificationCounter++}`;
      setNotifications((current) => [...current, { id, message, tone }]);
      window.setTimeout(() => dismiss(id), 4000);
    },
    [dismiss],
  );

  const value = useMemo(
    () => ({
      notifications,
      notifySuccess: (message: string) => push(message, 'success'),
      notifyError: (message: string) => push(message, 'error'),
      notifyInfo: (message: string) => push(message, 'info'),
      dismiss,
    }),
    [notifications, push, dismiss],
  );

  return (
    <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
  );
}

export function useNotification(): NotificationContextValue {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotification must be used within NotificationProvider');
  }
  return ctx;
}
