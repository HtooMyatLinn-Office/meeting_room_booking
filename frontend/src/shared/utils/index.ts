/**
 * Date/time helpers.
 *
 * Storage/API: ISO-8601 UTC (…Z).
 * Display: user's local timezone (browser default) unless noted.
 */

const SLOT_MS = 30 * 60 * 1000;
export const BOOKING_SLOT_MINUTES = 30;
export const MAX_BOOKING_DURATION_MS = 3 * 60 * 60 * 1000;

/** Format an ISO datetime in the user's local timezone. */
export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function formatDate(isoOrDate: string | Date): string {
  const date = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(date.getTime())) {
    return String(isoOrDate);
  }
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'full' }).format(date);
}

export function formatTime(isoOrDate: string | Date): string {
  const date = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(date.getTime())) {
    return String(isoOrDate);
  }
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function formatDuration(startIso: string, endIso: string): string {
  const ms = Date.parse(endIso) - Date.parse(startIso);
  if (!Number.isFinite(ms) || ms <= 0) {
    return '—';
  }
  const totalMinutes = Math.round(ms / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) {
    return `${minutes} min`;
  }
  if (minutes === 0) {
    return hours === 1 ? '1 hour' : `${hours} hours`;
  }
  return `${hours}h ${minutes}m`;
}

/** Convert a local wall-clock Date to ISO UTC for the API. */
export function toApiIsoUtc(date: Date): string {
  if (Number.isNaN(date.getTime())) {
    throw new Error('Invalid datetime');
  }
  return date.toISOString();
}

/** @deprecated Prefer building Date objects from slots; kept for compatibility. */
export function localInputToIsoUtc(localValue: string): string {
  return toApiIsoUtc(new Date(localValue));
}

export function defaultLocalDateTime(hoursAhead = 1): string {
  const date = new Date();
  date.setMinutes(0, 0, 0);
  date.setHours(date.getHours() + hoursAhead);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Local calendar date as YYYY-MM-DD. */
export function toLocalDateKey(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Parse YYYY-MM-DD as local midnight. */
export function parseLocalDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  if (!y || !m || !d) {
    throw new Error('Invalid date key');
  }
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

export { SLOT_MS };
export { getErrorMessage } from '../api/errors';
