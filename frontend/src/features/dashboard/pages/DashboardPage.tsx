import { useAuth } from '@/features/auth/context/AuthContext';
import { canManageUsers, canViewSummary } from '@/shared/auth/permissions';
import { RoleBadge } from '@/shared/components/RoleBadge';
import { PageHeader } from '@/shared/components/PageHeader';
import {
  ButtonLink,
  Card,
  NavCard,
  CalendarIcon,
  ChartIcon,
  UsersIcon,
  DoorIcon,
} from '@/shared/ui';
import { getAccessItems } from '../utils/accessItems';

export function DashboardPage() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  const accessItems = getAccessItems(user.role);

  return (
    <main className="page page--dashboard">
      <PageHeader
        title={`Welcome back, ${user.name}`}
        subtitle="Manage meeting room reservations and review usage from your dashboard."
      />

      <div className="dashboard-grid">
        <Card variant="elevated" className="dashboard-identity">
          <div className="dashboard-identity__row">
            <span className="dashboard-identity__avatar" aria-hidden="true">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <div>
              <p className="dashboard-identity__label">Signed in as</p>
              <p className="dashboard-identity__name">{user.name}</p>
              <RoleBadge role={user.role} />
            </div>
          </div>
        </Card>

        <section className="dashboard-nav" aria-label="Quick navigation">
          <NavCard
            to="/bookings"
            title="Bookings"
            description="Create, view, and manage room reservations."
            icon={<DoorIcon />}
          />
          {canViewSummary(user.role) ? (
            <NavCard
              to="/summary"
              title="Summary"
              description="Usage totals and bookings grouped by user."
              icon={<ChartIcon />}
            />
          ) : null}
          {canManageUsers(user.role) ? (
            <NavCard
              to="/users"
              title="Users"
              description="Create accounts and assign roles."
              icon={<UsersIcon />}
            />
          ) : null}
        </section>

        <Card title="Your access" variant="default" className="dashboard-access">
          <ul className="access-list">
            {accessItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="dashboard-access__action">
            <ButtonLink
              to="/bookings"
              size="lg"
              fullWidth
              icon={<CalendarIcon />}
            >
              Book Meeting Room
            </ButtonLink>
          </div>
        </Card>
      </div>
    </main>
  );
}
