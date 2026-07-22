import { Types } from 'mongoose';
import { BookingModel } from './bookings.model';
import type { Booking, CreateBookingInput } from './bookings.types';

type LeanBooking = {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  startTime: Date;
  endTime: Date;
  createdAt: Date;
};

function toBooking(doc: LeanBooking): Booking {
  return {
    id: String(doc._id),
    userId: String(doc.userId),
    startTime: doc.startTime,
    endTime: doc.endTime,
    createdAt: doc.createdAt,
  };
}

export const bookingsRepository = {
  async findAll(): Promise<Booking[]> {
    const docs = await BookingModel.find()
      .sort({ startTime: 1 })
      .lean<LeanBooking[]>()
      .exec();
    return docs.map(toBooking);
  },

  async findById(id: string): Promise<Booking | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const doc = await BookingModel.findById(id).lean<LeanBooking | null>().exec();
    return doc ? toBooking(doc) : null;
  },

  /**
   * Finds any booking that overlaps [startTime, endTime) using:
   *   existing.start < candidate.end AND existing.end > candidate.start
   */
  async findOverlapping(
    startTime: Date,
    endTime: Date,
    excludeBookingId?: string,
  ): Promise<Booking | null> {
    const filter: Record<string, unknown> = {
      startTime: { $lt: endTime },
      endTime: { $gt: startTime },
    };
    if (excludeBookingId && Types.ObjectId.isValid(excludeBookingId)) {
      filter._id = { $ne: new Types.ObjectId(excludeBookingId) };
    }

    const doc = await BookingModel.findOne(filter).lean<LeanBooking | null>().exec();
    return doc ? toBooking(doc) : null;
  },

  async create(input: CreateBookingInput): Promise<Booking> {
    const doc = await BookingModel.create({
      userId: new Types.ObjectId(input.userId),
      startTime: input.startTime,
      endTime: input.endTime,
    });

    return toBooking({
      _id: doc._id as Types.ObjectId,
      userId: doc.userId,
      startTime: doc.startTime,
      endTime: doc.endTime,
      createdAt: doc.createdAt,
    });
  },

  /**
   * Insert then re-check overlap (exclude self). If a race created a conflict,
   * roll back this insert. Works on standalone MongoDB (no replica-set transaction).
   */
  async createIfNoOverlap(input: CreateBookingInput): Promise<{
    booking: Booking;
    conflict: Booking | null;
  }> {
    const booking = await this.create(input);
    const conflict = await this.findOverlapping(
      input.startTime,
      input.endTime,
      booking.id,
    );
    if (conflict) {
      await this.deleteById(booking.id);
      return { booking, conflict };
    }
    return { booking, conflict: null };
  },

  async deleteById(id: string): Promise<Booking | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const doc = await BookingModel.findByIdAndDelete(id).lean<LeanBooking | null>().exec();
    return doc ? toBooking(doc) : null;
  },

  async deleteByUserId(userId: string): Promise<number> {
    if (!Types.ObjectId.isValid(userId)) {
      return 0;
    }
    const result = await BookingModel.deleteMany({ userId }).exec();
    return result.deletedCount;
  },
};
