import { UserSelector } from '../components/UserSelector';
import { useLoginActions } from '../hooks/useAuthActions';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { PageHeader } from '@/shared/components/PageHeader';
import { Card } from '@/shared/ui';
import { DoorIcon } from '@/shared/ui/icons';

export function LoginPage() {
  const { signIn, error, clearError, isLoading } = useLoginActions();

  return (
    <main className="page page--login">
      <div className="login-hero">
        <span className="login-hero__icon" aria-hidden="true">
          <DoorIcon />
        </span>
        <PageHeader
          title="Sign in"
          subtitle="Select an account to continue. Your role is verified on every request."
        />
      </div>

      <ErrorAlert message={error} onDismiss={clearError} />

      {isLoading ? (
        <LoadingSpinner label="Restoring session…" />
      ) : (
        <Card variant="elevated" className="login-card">
          <UserSelector onSelect={signIn} />
        </Card>
      )}
    </main>
  );
}
