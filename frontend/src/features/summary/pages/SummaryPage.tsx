import { useSummary } from '../hooks/useSummary';
import { UsageSummary } from '../components/UsageSummary';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { PageHeader } from '@/shared/components/PageHeader';

export function SummaryPage() {
  const { report, error, isLoading, clearError, reload } = useSummary();

  return (
    <main className="page page--wide">
      <PageHeader
        title="Summary"
        subtitle="Owner/Admin report — totals, per-user usage, and latest activity."
        actions={
          <button type="button" className="button-secondary" onClick={() => void reload()}>
            Refresh
          </button>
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
