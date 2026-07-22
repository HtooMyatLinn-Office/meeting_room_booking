import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage';
import { BookingsPage } from '@/features/bookings/pages/BookingsPage';
import { UsersPage } from '@/features/users/pages/UsersPage';
import { SummaryPage } from '@/features/summary/pages/SummaryPage';
import { useAuth } from '@/features/auth/context/AuthContext';
import { Layout } from '@/shared/components/Layout';
import { ProtectedRoute } from '@/shared/components/ProtectedRoute';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';

export function AppRouter() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <main className="page">
        <LoadingSpinner label="Loading application…" />
      </main>
    );
  }

  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route
            path="/login"
            element={user ? <Navigate to="/" replace /> : <LoginPage />}
          />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings"
            element={
              <ProtectedRoute>
                <BookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/summary"
            element={
              <ProtectedRoute roles={['owner', 'admin']}>
                <SummaryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/users"
            element={
              <ProtectedRoute roles={['admin']}>
                <UsersPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
