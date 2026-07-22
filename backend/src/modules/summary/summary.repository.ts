import { Types } from 'mongoose';
import { UserModel } from '../users/users.model';
import { BookingModel } from '../bookings/bookings.model';
import type { UserRole } from '../../shared/types/roles';
import type { SummaryReport } from './summary.types';

type AggregatedUserRow = {
  _id: Types.ObjectId;
  name: string;
  role: UserRole;
  totalBookings: number;
  bookings: Array<{
    _id: Types.ObjectId;
    userId: Types.ObjectId;
    startTime: Date;
    endTime: Date;
    createdAt: Date;
  }>;
};

type UserFacetResult = {
  totals: Array<{ totalUsers: number; totalBookings: number }>;
  users: AggregatedUserRow[];
};

type LatestBookingRow = {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  startTime: Date;
  endTime: Date;
  createdAt: Date;
  userName?: string;
};

/**
 * Builds the Owner/Admin report with MongoDB aggregation.
 * See docs/SUMMARY_AGGREGATION.md for pipeline explanation.
 */
export const summaryRepository = {
  async getReport(): Promise<SummaryReport> {
    const [userFacet] = await UserModel.aggregate<UserFacetResult>([
      { $sort: { name: 1 } },
      {
        $lookup: {
          from: 'bookings',
          localField: '_id',
          foreignField: 'userId',
          as: 'bookings',
        },
      },
      {
        $addFields: {
          totalBookings: { $size: '$bookings' },
          bookings: {
            $sortArray: {
              input: '$bookings',
              sortBy: { startTime: 1 },
            },
          },
        },
      },
      {
        $facet: {
          totals: [
            {
              $group: {
                _id: null,
                totalUsers: { $sum: 1 },
                totalBookings: { $sum: '$totalBookings' },
              },
            },
            {
              $project: {
                _id: 0,
                totalUsers: 1,
                totalBookings: 1,
              },
            },
          ],
          users: [
            {
              $project: {
                _id: 1,
                name: 1,
                role: 1,
                totalBookings: 1,
                bookings: {
                  $map: {
                    input: '$bookings',
                    as: 'booking',
                    in: {
                      _id: '$$booking._id',
                      userId: '$$booking.userId',
                      startTime: '$$booking.startTime',
                      endTime: '$$booking.endTime',
                      createdAt: '$$booking.createdAt',
                    },
                  },
                },
              },
            },
          ],
        },
      },
    ]).exec();

    const totalsRow = userFacet?.totals[0];
    const users = userFacet?.users ?? [];

    const [latest] = await BookingModel.aggregate<LatestBookingRow>([
      { $sort: { createdAt: -1 } },
      { $limit: 1 },
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user',
        },
      },
      {
        $addFields: {
          userName: {
            $ifNull: [{ $arrayElemAt: ['$user.name', 0] }, null],
          },
        },
      },
      {
        $project: {
          _id: 1,
          userId: 1,
          startTime: 1,
          endTime: 1,
          createdAt: 1,
          userName: 1,
        },
      },
    ]).exec();

    const bookingsPerUser = users.map((user) => ({
      userId: String(user._id),
      name: user.name,
      role: user.role,
      totalBookings: user.totalBookings,
    }));

    const bookingsGroupedByUser = users.map((user) => ({
      userId: String(user._id),
      name: user.name,
      role: user.role,
      totalBookings: user.totalBookings,
      bookings: user.bookings.map((booking) => ({
        id: String(booking._id),
        userId: String(booking.userId),
        startTime: booking.startTime,
        endTime: booking.endTime,
        createdAt: booking.createdAt,
      })),
    }));

    return {
      totals: {
        totalUsers: totalsRow?.totalUsers ?? 0,
        totalBookings: totalsRow?.totalBookings ?? 0,
      },
      bookingsPerUser,
      bookingsGroupedByUser,
      latestBooking: latest
        ? {
            id: String(latest._id),
            userId: String(latest.userId),
            userName: latest.userName ?? null,
            startTime: latest.startTime,
            endTime: latest.endTime,
            createdAt: latest.createdAt,
          }
        : null,
    };
  },
};
