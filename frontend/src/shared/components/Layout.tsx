import { NavLink } from 'react-router-dom';
import { useAuth } from '@/features/auth/context/AuthContext';
import { canManageUsers, canViewSummary } from '@/shared/auth/permissions';
import { RoleBadge } from './RoleBadge';
import type { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__top">
          <div className="app-header__brand">Meeting Room</div>
          {user ? (
            <div className="app-header__user">
              <div className="app-header__identity">
                <span className="app-header__name">{user.name}</span>
                <RoleBadge role={user.role} />
              </div>
              <button type="button" className="button-secondary" onClick={logout}>
                Switch user
              </button>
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
      </header>

      <div className="app-content">{children}</div>
    </div>
  );
}
