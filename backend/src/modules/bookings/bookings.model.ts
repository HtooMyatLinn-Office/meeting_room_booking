import { Schema, model, type HydratedDocument, type Model, Types } from 'mongoose';
import type { BookingDocument } from './bookings.types';

/**
 * Booking collection — reservations for the single shared meeting room.
 *
 * Spec fields: id (_id), userId, startTime, endTime, createdAt
 *
 * Time assumptions (enforced here + later in services):
 * - Stored as UTC Date values
 * - startTime must be strictly before endTime
 * - Overlap rules / back-to-back policy are enforced in the service layer
 *   (schema only guarantees a valid interval shape)
 */
const bookingSchema = new Schema<BookingDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Booking userId is required'],
      validate: {
        validator(value: Types.ObjectId) {
          return Types.ObjectId.isValid(value);
        },
        message: 'Booking userId must be a valid ObjectId',
      },
    },
    startTime: {
      type: Date,
      required: [true, 'Booking startTime is required'],
    },
    endTime: {
      type: Date,
      required: [true, 'Booking endTime is required'],
      validate: {
        validator(this: BookingDocument, value: Date) {
          return this.startTime instanceof Date && value > this.startTime;
        },
        message: 'endTime must be after startTime',
      },
    },
  },
  {
    collection: 'bookings',
    // Spec requires createdAt; updatedAt is intentionally omitted.
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
    toJSON: {
      virtuals: true,
      transform(_doc, ret: Record<string, unknown>) {
        ret.id = String(ret._id);
        ret.userId = String(ret.userId);
        delete ret._id;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform(_doc, ret: Record<string, unknown>) {
        ret.id = String(ret._id);
        ret.userId = String(ret.userId);
        delete ret._id;
        return ret;
      },
    },
  },
);

/**
 * Index: { startTime: 1, endTime: 1 }
 * Why: Overlap detection is the core write-path query, e.g.
 *   startTime < newEnd AND endTime > newStart
 * A compound index on the interval endpoints supports efficient range scans
 * when creating a booking and rejecting identical / partial / nested overlaps.
 */
bookingSchema.index({ startTime: 1, endTime: 1 });

/**
 * Index: { userId: 1, startTime: 1 }
 * Why:
 * - List / group bookings by creator (owner summary: bookings grouped by user)
 * - Cascade-delete all bookings for a user when an admin deletes that user
 * - Ownership checks when a role=user deletes "their own" booking
 * Leading userId + startTime supports per-user chronological listing.
 */
bookingSchema.index({ userId: 1, startTime: 1 });

/**
 * Index: { createdAt: -1 }
 * Why: Admin/owner "recent activity" style listing ordered by creation time
 * without sorting the full collection in memory.
 */
bookingSchema.index({ createdAt: -1 });

export type BookingModelDocument = HydratedDocument<BookingDocument>;
export type BookingModelType = Model<BookingDocument>;

export const BookingModel = model<BookingDocument>('Booking', bookingSchema);
