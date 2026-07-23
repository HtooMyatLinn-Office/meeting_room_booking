import { z } from 'zod';
import { objectIdSchema, isoUtcDateTimeSchema } from '../../shared/validation/schemas';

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
  });

export const bookingIdParamsSchema = z.object({
  id: objectIdSchema('Invalid booking id'),
});

export const bookingsValidation = {
  createBody: createBookingBodySchema,
  idParams: bookingIdParamsSchema,
};
