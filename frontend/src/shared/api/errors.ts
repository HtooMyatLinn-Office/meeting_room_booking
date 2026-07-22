export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(message: string, status: number, code: string, details?: unknown) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

type ZodFlatten = {
  formErrors?: string[];
  fieldErrors?: Record<string, string[] | undefined>;
};

type OverlapDetails = {
  conflictingStartTime?: string;
  conflictingEndTime?: string;
  candidateStartTime?: string;
  candidateEndTime?: string;
};

function formatZodDetails(details: unknown): string | null {
  if (!details || typeof details !== 'object') {
    return null;
  }
  const flattened = details as ZodFlatten;
  const fieldMessages = Object.entries(flattened.fieldErrors ?? {}).flatMap(([field, messages]) =>
    (messages ?? []).map((message) => `${field}: ${message}`),
  );
  const all = [...(flattened.formErrors ?? []), ...fieldMessages];
  return all.length > 0 ? all.join('; ') : null;
}

function formatOverlapDetails(details: unknown): string | null {
  if (!details || typeof details !== 'object') {
    return null;
  }
  const overlap = details as OverlapDetails;
  if (!overlap.conflictingStartTime || !overlap.conflictingEndTime) {
    return null;
  }
  return `Conflicts with ${overlap.conflictingStartTime} → ${overlap.conflictingEndTime}`;
}

/** Prefer backend message; append structured details when helpful. */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (error instanceof ApiClientError) {
    const zodExtra = formatZodDetails(error.details);
    if (zodExtra && error.message.toLowerCase().includes('validation')) {
      return zodExtra;
    }
    const overlapExtra = formatOverlapDetails(error.details);
    if (overlapExtra && !error.message.includes(overlapExtra)) {
      return `${error.message} (${overlapExtra})`;
    }
    return error.message || fallback;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
