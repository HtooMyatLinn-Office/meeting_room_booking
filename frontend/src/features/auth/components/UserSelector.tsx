import { useState, type FormEvent } from 'react';
import { useSelectableUsers } from '../hooks/useAuthActions';
import { getErrorMessage } from '@/shared/api/errors';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { RoleBadge } from '@/shared/components/RoleBadge';
import { Button, FormField, FormStack } from '@/shared/ui';

interface UserSelectorProps {
  onSelect: (userId: string) => Promise<void>;
  disabled?: boolean;
}

/** Presentational picker — account loading via useSelectableUsers; sign-in via parent hook. */
export function UserSelector({ onSelect, disabled }: UserSelectorProps) {
  const { data: users, error: loadError, isLoading, clearError } = useSelectableUsers();
  const [selectedId, setSelectedId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const list = users ?? [];
  const effectiveSelected =
    selectedId && list.some((user) => user.id === selectedId)
      ? selectedId
      : (list[0]?.id ?? '');

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!effectiveSelected) {
      setError('Select an account to continue');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSelect(effectiveSelected);
    } catch (err) {
      setError(getErrorMessage(err, 'Login failed'));
    } finally {
      setSubmitting(false);
    }
  }

  if (isLoading) {
    return <LoadingSpinner label="Loading accounts…" />;
  }

  return (
    <FormStack>
      <form className="ui-form user-selector" onSubmit={(e) => void handleSubmit(e)}>
        <ErrorAlert
          message={error ?? loadError}
          onDismiss={() => {
            setError(null);
            clearError();
          }}
        />

        <FormField label="Select account" htmlFor="account">
          <select
            id="account"
            className="ui-select"
            value={effectiveSelected}
            disabled={disabled || submitting || list.length === 0}
            onChange={(e) => setSelectedId(e.target.value)}
          >
            {list.length === 0 ? <option value="">No users available</option> : null}
            {list.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.role})
              </option>
            ))}
          </select>
        </FormField>

        {effectiveSelected ? (
          <p className="user-selector__preview">
            Selected role:{' '}
            <RoleBadge role={list.find((u) => u.id === effectiveSelected)?.role ?? 'user'} />
          </p>
        ) : null}

        <Button type="submit" fullWidth disabled={disabled || submitting || !effectiveSelected}>
          {submitting ? 'Signing in…' : 'Continue as this user'}
        </Button>
      </form>
    </FormStack>
  );
}
