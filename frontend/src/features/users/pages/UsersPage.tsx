import { useAuth } from '@/features/auth/context/AuthContext';
import { useUsers } from '../hooks/useUsers';
import { UserForm } from '../components/UserForm';
import { UserList } from '../components/UserList';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { PageHeader } from '@/shared/components/PageHeader';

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
        title="Users"
        subtitle="Admin-only. Roles are loaded from the database on every request."
      />

      <section className="panel">
        <h2>Create user</h2>
        <UserForm onSubmit={createUser} />
      </section>

      <section className="panel">
        <h2>All users</h2>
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
      </section>
    </main>
  );
}
