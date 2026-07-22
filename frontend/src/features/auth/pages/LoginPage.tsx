import { UserSelector } from '../components/UserSelector';
import { useLoginActions } from '../hooks/useAuthActions';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { PageHeader } from '@/shared/components/PageHeader';

export function LoginPage() {
  const { signIn, error, clearError, isLoading } = useLoginActions();

  return (
    <main className="page page--login">
      <PageHeader
        title="Sign in"
        subtitle="No password — select an account. Your role comes from the database on every request."
      />

      <ErrorAlert message={error} onDismiss={clearError} />

      {isLoading ? (
        <LoadingSpinner label="Restoring session…" />
      ) : (
        <section className="panel">
          <UserSelector onSelect={signIn} />
        </section>
      )}
    </main>
  );
}
