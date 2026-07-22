import { AuthProvider } from '@/features/auth/context/AuthContext';
import { NotificationProvider } from '@/shared/notifications/NotificationContext';
import { ToastStack } from '@/shared/notifications/ToastStack';
import type { ReactNode } from 'react';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <NotificationProvider>
      <AuthProvider>
        {children}
        <ToastStack />
      </AuthProvider>
    </NotificationProvider>
  );
}
