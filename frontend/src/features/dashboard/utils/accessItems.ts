import type { UserRole } from '@/shared/types';
import { canManageUsers, canViewSummary } from '@/shared/auth/permissions';

/** Role-based capability bullets for the dashboard access card. */
export function getAccessItems(role: UserRole): string[] {
  const items = [
    'Create and view bookings',
    role === 'user' ? 'Delete your own bookings only' : 'Delete any booking',
  ];

  if (canViewSummary(role)) {
    items.push('View owner/admin summary report');
  }

  if (canManageUsers(role)) {
    items.push('Manage users and roles');
  }

  return items;
}
