import { z } from 'zod';
import { objectIdSchema, isoUtcDateTimeSchema } from '../../shared/validation/schemas';

/** Matches frontend slot UI — maximum reservation length. */
export const MAX_BOOKING_DURATION_MS = 3 * 60 * 60 * 1000;

export const createBookingBodySchema = z
  .object({
    startTime: isoUtcDateTimeSchema,
    endTime: isoUtcDateTimeSchema,
  })
  .superRefine((value, ctx) => {
    if (!(value.startTime.getTime() < value.endTime.getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endTime'],
        message: 'startTime must be before endTime',
      });
    }

    const durationMs = value.endTime.getTime() - value.startTime.getTime();
    if (durationMs > MAX_BOOKING_DURATION_MS) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endTime'],
        message: 'Maximum booking duration is 3 hours',
      });
    }
  });

export const bookingIdParamsSchema = z.object({
  id: objectIdSchema('Invalid booking id'),
});

export const bookingsValidation = {
  createBody: createBookingBodySchema,
  idParams: bookingIdParamsSchema,
};
