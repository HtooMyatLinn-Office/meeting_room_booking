import { toIsoUtc } from '../../shared/utils/time';
import type { UserRole } from '../../shared/types/roles';
import type { SummaryReport } from './summary.types';

/** Frontend-optimized DTO for GET /summary */
export interface SummaryReportDto {
  totals: {
    totalBookings: number;
    totalUsers: number;
  };
  bookingsPerUser: Array<{
    userId: string;
    name: string;
    role: UserRole;
    totalBookings: number;
  }>;
  bookingsGroupedByUser: Array<{
    userId: string;
    name: string;
    role: UserRole;
    totalBookings: number;
    bookings: Array<{
      id: string;
      userId: string;
      startTime: string;
      endTime: string;
      createdAt: string;
    }>;
  }>;
  latestBooking: {
    id: string;
    userId: string;
    userName: string | null;
    startTime: string;
    endTime: string;
    createdAt: string;
  } | null;
}

export function toSummaryReportDto(report: SummaryReport): SummaryReportDto {
  return {
    totals: {
      totalBookings: report.totals.totalBookings,
      totalUsers: report.totals.totalUsers,
    },
    bookingsPerUser: report.bookingsPerUser.map((item) => ({
      userId: item.userId,
      name: item.name,
      role: item.role,
      totalBookings: item.totalBookings,
    })),
    bookingsGroupedByUser: report.bookingsGroupedByUser.map((group) => ({
      userId: group.userId,
      name: group.name,
      role: group.role,
      totalBookings: group.totalBookings,
      bookings: group.bookings.map((booking) => ({
        id: booking.id,
        userId: booking.userId,
        startTime: toIsoUtc(booking.startTime),
        endTime: toIsoUtc(booking.endTime),
        createdAt: toIsoUtc(booking.createdAt),
      })),
    })),
    latestBooking: report.latestBooking
      ? {
          id: report.latestBooking.id,
          userId: report.latestBooking.userId,
          userName: report.latestBooking.userName,
          startTime: toIsoUtc(report.latestBooking.startTime),
          endTime: toIsoUtc(report.latestBooking.endTime),
          createdAt: toIsoUtc(report.latestBooking.createdAt),
        }
      : null,
  };
}
