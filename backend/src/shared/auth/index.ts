export { Permission, ROLE_PERMISSIONS } from './permissions';
export type { Permission as AppPermission } from './permissions';
export {
  permissionsForRole,
  hasPermission,
  hasAnyPermission,
  assertPermission,
  assertAnyPermission,
  canDeleteBooking,
  assertCanDeleteBooking,
} from './authorize';
