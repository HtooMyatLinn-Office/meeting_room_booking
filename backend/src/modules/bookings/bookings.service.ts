import { AppError } from '../../shared/errors/AppError';
import type { AuthUser } from '../../shared/types/authUser';
import {
  assertCanDeleteBooking,
  assertPermission,
} from '../../shared/auth/authorize';
import { Permission } from '../../shared/auth/permissions';
import { assertValidBookingDuration } from '../../shared/booking/bookingRules';
import { bookingOverlapService } from '../../shared/services/bookingOverlap';
import type { Booking } from './bookings.types';
import { bookingsRepository } from './bookings.repository';
import type { CreateBookingDto } from './bookings.dto';

export const bookingsService = {
  async listBookings(actor: AuthUser): Promise<Booking[]> {
    assertPermission(actor, Permission.BookingView);
    return bookingsRepository.findAll();
  },

  async createBooking(actor: AuthUser, input: CreateBookingDto): Promise<Booking> {
    assertPermission(actor, Permission.BookingCreate);

    const candidate = {
      startTime: input.startTime,
      endTime: input.endTime,
    };

    bookingOverlapService.assertValidInterval(candidate);
    assertValidBookingDuration(actor.role, candidate);

    // Fast-fail before write when an obvious conflict already exists.
    const existingConflict = await bookingsRepository.findOverlapping(
      candidate.startTime,
      candidate.endTime,
    );
    bookingOverlapService.assertNoOverlap(
      candidate,
      existingConflict
        ? {
            id: existingConflict.id,
            startTime: existingConflict.startTime,
            endTime: existingConflict.endTime,
          }
        : null,
    );

    // Insert + re-check to reduce concurrent double-booking races (standalone Mongo safe).
    const { booking, conflict } = await bookingsRepository.createIfNoOverlap({
      userId: actor.id,
      startTime: candidate.startTime,
      endTime: candidate.endTime,
    });

    bookingOverlapService.assertNoOverlap(
      candidate,
      conflict
        ? {
            id: conflict.id,
            startTime: conflict.startTime,
            endTime: conflict.endTime,
          }
        : null,
    );

    return booking;
  },

  async deleteBooking(id: string, actor: AuthUser): Promise<Booking> {
    const existing = await bookingsRepository.findById(id);
    if (!existing) {
      throw AppError.notFound('Booking not found');
    }

    assertCanDeleteBooking(actor, existing.userId);

    const deleted = await bookingsRepository.deleteById(id);
    if (!deleted) {
      throw AppError.notFound('Booking not found');
    }

    return deleted;
  },
};
