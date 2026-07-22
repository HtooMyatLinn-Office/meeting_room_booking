import type { Types } from 'mongoose';

/**
 * Domain Booking entity (API / service layer).
 * `id` maps from MongoDB `_id`; `userId` is the creator's user id string.
 */
export interface Booking {
  id: string;
  userId: string;
  startTime: Date;
  endTime: Date;
  createdAt: Date;
}

/**
 * Persistence shape for a Booking document (before lean/transform).
 */
export interface BookingDocument {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  startTime: Date;
  endTime: Date;
  createdAt: Date;
}

/** Fields required to create a booking. */
export interface CreateBookingInput {
  userId: string;
  startTime: Date;
  endTime: Date;
}
