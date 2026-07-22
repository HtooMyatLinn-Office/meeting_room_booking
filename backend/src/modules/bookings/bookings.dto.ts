import type { z } from 'zod';
import type { createBookingBodySchema } from './bookings.validation';
import { toIsoUtc } from '../../shared/utils/time';
import type { Booking } from './bookings.types';

export type CreateBookingDto = z.infer<typeof createBookingBodySchema>;

export interface BookingResponseDto {
  id: string;
  userId: string;
  startTime: string;
  endTime: string;
  createdAt: string;
}

export function toBookingResponseDto(booking: Booking): BookingResponseDto {
  return {
    id: booking.id,
    userId: booking.userId,
    startTime: toIsoUtc(booking.startTime),
    endTime: toIsoUtc(booking.endTime),
    createdAt: toIsoUtc(booking.createdAt),
  };
}
