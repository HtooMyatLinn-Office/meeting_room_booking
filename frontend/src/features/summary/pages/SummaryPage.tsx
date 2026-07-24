import { useSummary } from '../hooks/useSummary';
import { UsageSummary } from '../components/UsageSummary';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { PageHeader } from '@/shared/components/PageHeader';
import { Button } from '@/shared/ui';

export function SummaryPage() {
  const { report, error, isLoading, clearError, reload } = useSummary();

  return (
    <main className="page page--wide">
      <PageHeader
        title="Usage summary"
        subtitle="Totals, per-user activity, and grouped bookings for owner and admin roles."
        actions={
          <Button variant="secondary" size="sm" onClick={() => void reload()}>
            Refresh
          </Button>
        }
      />

      <ErrorAlert message={error} onDismiss={clearError} />

      {isLoading ? (
        <LoadingSpinner label="Loading summary…" />
      ) : report ? (
        <UsageSummary report={report} />
      ) : null}
    </main>
  );
}
