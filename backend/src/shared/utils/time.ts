/**
 * Time helpers — all booking times are handled as UTC instants.
 *
 * Assumptions:
 * - API accepts ISO-8601 strings (with or without explicit `Z` / offset)
 * - `Date` in Node/Mongo stores an absolute UTC instant
 * - Comparisons use `getTime()` (epoch ms) so local timezone never affects overlap logic
 */

export function parseUtcDate(value: string | Date): Date {
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid datetime: ${String(value)}`);
  }
  return date;
}

export function toIsoUtc(date: Date): string {
  return date.toISOString();
}

export function isStrictlyBefore(start: Date, end: Date): boolean {
  return start.getTime() < end.getTime();
}
