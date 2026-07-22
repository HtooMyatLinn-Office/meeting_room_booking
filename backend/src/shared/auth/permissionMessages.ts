/** Human-readable labels for permission codes (machine code stays in `error.code`). */
const PERMISSION_LABELS: Record<string, string> = {
  'booking:create': 'create bookings',
  'booking:view': 'view bookings',
  'booking:delete:own': 'delete your own bookings',
  'booking:delete:any': 'delete any booking',
  'booking:summary': 'view the usage summary',
  'booking:grouped': 'view bookings grouped by user',
  'user:create': 'create users',
  'user:view': 'view users',
  'user:delete': 'delete users',
  'user:update-role': 'change user roles',
};

export function permissionDeniedMessage(permission: string): string {
  const label = PERMISSION_LABELS[permission] ?? permission;
  return `You do not have permission to ${label}.`;
}

export function anyPermissionDeniedMessage(permissions: readonly string[]): string {
  const labels = permissions.map((p) => PERMISSION_LABELS[p] ?? p);
  return `You do not have permission to perform this action (requires: ${labels.join(' or ')}).`;
}
