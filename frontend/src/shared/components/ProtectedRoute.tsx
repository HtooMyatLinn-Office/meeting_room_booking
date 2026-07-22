import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/context/AuthContext';
import { LoadingSpinner } from './LoadingSpinner';
import { PageHeader } from './PageHeader';
import type { UserRole } from '@/shared/types';
import type { ReactNode } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
  /** If set, only these roles may view the route (UI gate; server still enforces). */
  roles?: UserRole[];
}

export function ProtectedRoute({ children, roles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <main className="page">
        <LoadingSpinner label="Checking session…" />
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <main className="page">
        <PageHeader title="Access denied" subtitle="Your role cannot open this page." />
        <section className="panel">
          <p>
            Signed in as <strong>{user.name}</strong> with role <strong>{user.role}</strong>.
          </p>
          <p className="muted">
            Permissions are enforced on the server. If you need this area, switch to an account
            with the right role.
          </p>
          <p>
            <Link to="/">Back to dashboard</Link>
          </p>
        </section>
      </main>
    );
  }

  return children;
}
