import type { UserRole } from '@/shared/types';

interface RoleBadgeProps {
  role: UserRole | string;
}

export function RoleBadge({ role }: RoleBadgeProps) {
  const normalized = role === 'admin' || role === 'owner' || role === 'user' ? role : 'user';
  return (
    <span className={`role-badge role-badge--${normalized}`} title={`Role: ${normalized}`}>
      {normalized}
    </span>
  );
}
