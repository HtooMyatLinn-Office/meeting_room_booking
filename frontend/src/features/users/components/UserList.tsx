import { useState } from 'react';
import { USER_ROLE_OPTIONS, isUserRole } from '@/shared/auth/permissions';
import { EmptyState } from '@/shared/components/EmptyState';
import { RoleBadge } from '@/shared/components/RoleBadge';
import { Button } from '@/shared/ui';
import type { User, UserRole } from '@/shared/types';

interface UserListProps {
  users: User[];
  currentUserId: string;
  onChangeRole: (id: string, role: UserRole) => Promise<unknown>;
  onDelete: (id: string) => Promise<unknown>;
}

export function UserList({ users, currentUserId, onChangeRole, onDelete }: UserListProps) {
  const [pendingId, setPendingId] = useState<string | null>(null);

  if (users.length === 0) {
    return <EmptyState title="No users" description="Create an account to get started." />;
  }

  async function handleRoleChange(id: string, role: UserRole) {
    setPendingId(id);
    try {
      await onChangeRole(id, role);
    } catch {
      // Error toast handled by useUsers
    } finally {
      setPendingId(null);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!window.confirm(`Delete user "${name}"? Their bookings will also be removed.`)) {
      return;
    }
    setPendingId(id);
    try {
      await onDelete(id);
    } catch {
      // Error toast handled by useUsers
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Role</th>
            <th>Change role</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {users.map((user) => {
            const isSelf = user.id === currentUserId;
            const busy = pendingId === user.id;
            return (
              <tr key={user.id}>
                <td>
                  {user.name}
                  {isSelf ? <span className="chip">you</span> : null}
                </td>
                <td>
                  <RoleBadge role={user.role} />
                </td>
                <td>
                  <select
                    className="ui-select ui-select--inline"
                    value={user.role}
                    disabled={busy}
                    onChange={(e) => {
                      if (isUserRole(e.target.value)) {
                        void handleRoleChange(user.id, e.target.value);
                      }
                    }}
                  >
                    {USER_ROLE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="data-table__actions">
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    disabled={busy || isSelf}
                    title={isSelf ? 'You cannot delete your own account' : 'Delete user'}
                    onClick={() => void handleDelete(user.id, user.name)}
                  >
                    {busy ? 'Working…' : 'Delete'}
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
