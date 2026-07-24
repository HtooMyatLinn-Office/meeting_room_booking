import { NavLink } from 'react-router-dom';
import { useAuth } from '@/features/auth/context/AuthContext';
import { canManageUsers, canViewSummary } from '@/shared/auth/permissions';
import { RoleBadge } from './RoleBadge';
import { Button } from '@/shared/ui';
import { DoorIcon } from '@/shared/ui/icons';
import type { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__inner">
          <div className="app-header__top">
            <div className="app-header__brand">
              <span className="app-header__logo" aria-hidden="true">
                <DoorIcon />
              </span>
              <div>
                <span className="app-header__brand-name">Meeting Room</span>
                <span className="app-header__brand-tag">Reservation System</span>
              </div>
            </div>
            {user ? (
              <div className="app-header__user">
                <div className="app-header__identity">
                  <span className="app-header__name">{user.name}</span>
                  <RoleBadge role={user.role} />
                </div>
                <Button variant="secondary" size="sm" onClick={logout}>
                  Switch user
                </Button>
              </div>
            ) : null}
          </div>

          {user ? (
            <nav className="app-nav" aria-label="Main">
              <NavLink to="/" end>
                Dashboard
              </NavLink>
              <NavLink to="/bookings">Bookings</NavLink>
              {canViewSummary(user.role) ? <NavLink to="/summary">Summary</NavLink> : null}
              {canManageUsers(user.role) ? <NavLink to="/users">Users</NavLink> : null}
            </nav>
          ) : null}
        </div>
      </header>

      <div className="app-content">{children}</div>
    </div>
  );
}
