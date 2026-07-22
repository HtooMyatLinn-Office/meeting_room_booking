import { z } from 'zod';
import { Types } from 'mongoose';
import { parseUtcDate } from '../utils/time';

/** 24-char hex ObjectId (stricter than mongoose isValid alone). */
export function objectIdSchema(message = 'Invalid id') {
  return z
    .string()
    .trim()
    .regex(/^[a-fA-F0-9]{24}$/, message)
    .refine((value) => Types.ObjectId.isValid(value), { message });
}

/**
 * ISO-8601 datetime that includes an explicit timezone (Z or ±offset).
 * Avoids ambiguous local-time parsing of strings like "2026-08-01T10:00:00".
 */
export const isoUtcDateTimeSchema = z
  .string({ required_error: 'Datetime is required' })
  .trim()
  .min(1, 'Datetime is required')
  .refine(
    (value) => /([zZ]|[+-]\d{2}:?\d{2})$/.test(value),
    {
      message:
        'Datetime must be ISO-8601 with a timezone (e.g. 2026-08-01T10:00:00.000Z)',
    },
  )
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: 'Datetime must be a valid ISO-8601 value',
  })
  .transform((value) => parseUtcDate(value));
