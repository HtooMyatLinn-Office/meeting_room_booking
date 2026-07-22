import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { AppError } from '../../shared/errors/AppError';
import { toBookingResponseDto, type CreateBookingDto } from './bookings.dto';
import { bookingsService } from './bookings.service';

function requireActor(req: Request) {
  if (!req.currentUser) {
    throw AppError.unauthorized('Please sign in by selecting a user account.');
  }
  return req.currentUser;
}

export const bookingsController = {
  async list(req: Request, res: Response): Promise<void> {
    const bookings = await bookingsService.listBookings(requireActor(req));
    res.status(StatusCodes.OK).json({
      success: true,
      data: bookings.map(toBookingResponseDto),
    });
  },

  async create(req: Request, res: Response): Promise<void> {
    const body = req.body as CreateBookingDto;
    const booking = await bookingsService.createBooking(requireActor(req), body);
    res.status(StatusCodes.CREATED).json({
      success: true,
      data: toBookingResponseDto(booking),
    });
  },

  async remove(req: Request, res: Response): Promise<void> {
    const { id } = req.params as { id: string };
    const booking = await bookingsService.deleteBooking(id, requireActor(req));
    res.status(StatusCodes.OK).json({
      success: true,
      data: toBookingResponseDto(booking),
    });
  },
};
