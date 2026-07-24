import { useState, type FormEvent } from 'react';
import { getErrorMessage } from '@/shared/api/errors';
import { USER_ROLE_OPTIONS, isUserRole } from '@/shared/auth/permissions';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { Button, FormField, FormGrid, FormStack } from '@/shared/ui';
import type { UserRole } from '@/shared/types';

interface UserFormProps {
  onSubmit: (input: { name: string; role: UserRole }) => Promise<unknown>;
}

export function UserForm({ onSubmit }: UserFormProps) {
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('user');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({ name: name.trim(), role });
      setName('');
      setRole('user');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create user'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <FormStack>
      <form className="ui-form" onSubmit={(e) => void handleSubmit(e)}>
        <ErrorAlert message={error} onDismiss={() => setError(null)} />
        <FormGrid>
          <FormField label="Name">
            <input
              className="ui-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              required
              disabled={submitting}
              placeholder="Full name"
            />
          </FormField>
          <FormField label="Role">
            <select
              className="ui-select"
              value={role}
              onChange={(e) => {
                if (isUserRole(e.target.value)) {
                  setRole(e.target.value);
                }
              }}
              disabled={submitting}
            >
              {USER_ROLE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </FormField>
        </FormGrid>
        <Button type="submit" disabled={submitting || !name.trim()}>
          {submitting ? 'Creating…' : 'Create user'}
        </Button>
      </form>
    </FormStack>
  );
}
