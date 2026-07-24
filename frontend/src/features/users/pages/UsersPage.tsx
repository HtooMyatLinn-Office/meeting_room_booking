import { useAuth } from '@/features/auth/context/AuthContext';
import { useUsers } from '../hooks/useUsers';
import { UserForm } from '../components/UserForm';
import { UserList } from '../components/UserList';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { PageHeader } from '@/shared/components/PageHeader';
import { Card } from '@/shared/ui';

export function UsersPage() {
  const { user } = useAuth();
  const {
    users,
    isLoading,
    error,
    clearError,
    createUser,
    updateRole,
    deleteUser,
  } = useUsers();

  if (!user) {
    return null;
  }

  return (
    <main className="page page--wide">
      <PageHeader
        title="User management"
        subtitle="Admin-only. Create accounts, assign roles, and remove users."
      />

      <Card title="Create user" subtitle="New users can sign in and create bookings immediately.">
        <UserForm onSubmit={createUser} />
      </Card>

      <Card title="All users">
        <ErrorAlert message={error} onDismiss={clearError} />
        {isLoading ? (
          <LoadingSpinner label="Loading users…" />
        ) : (
          <UserList
            users={users}
            currentUserId={user.id}
            onChangeRole={updateRole}
            onDelete={deleteUser}
          />
        )}
      </Card>
    </main>
  );
}
