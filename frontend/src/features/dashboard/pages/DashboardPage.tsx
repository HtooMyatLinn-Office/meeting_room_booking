import { Link } from 'react-router-dom';
import { useAuth } from '@/features/auth/context/AuthContext';
import { canManageUsers, canViewSummary } from '@/shared/auth/permissions';
import { RoleBadge } from '@/shared/components/RoleBadge';
import { PageHeader } from '@/shared/components/PageHeader';

export function DashboardPage() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  return (
    <main className="page">
      <PageHeader
        title={`Welcome, ${user.name}`}
        subtitle="Meeting room booking — permissions are enforced on the server."
      />

      <section className="panel identity-panel">
        <p>
          Signed in as <strong>{user.name}</strong>
        </p>
        <p>
          Role: <RoleBadge role={user.role} />
        </p>
      </section>

      <section className="card-grid">
        <Link className="nav-card" to="/bookings">
          <h2>Bookings</h2>
          <p className="muted">Create, view, and delete reservations.</p>
        </Link>

        {canViewSummary(user.role) ? (
          <Link className="nav-card" to="/summary">
            <h2>Summary</h2>
            <p className="muted">Usage totals and bookings grouped by user.</p>
          </Link>
        ) : null}

        {canManageUsers(user.role) ? (
          <Link className="nav-card" to="/users">
            <h2>Users</h2>
            <p className="muted">Create users and change roles.</p>
          </Link>
        ) : null}
      </section>

      <section className="panel">
        <h2>Your access</h2>
        <ul className="access-list">
          <li>Create and view bookings</li>
          <li>
            Delete{' '}
            {user.role === 'user' ? 'your own bookings only' : 'any booking'}
          </li>
          {canViewSummary(user.role) ? <li>View owner/admin summary report</li> : null}
          {canManageUsers(user.role) ? <li>Manage users and roles</li> : null}
        </ul>
      </section>
    </main>
  );
}
