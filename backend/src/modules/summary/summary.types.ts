import type { UserRole } from '../../shared/types/roles';

export interface SummaryBookingItem {
  id: string;
  userId: string;
  startTime: Date;
  endTime: Date;
  createdAt: Date;
}

export interface BookingsPerUserItem {
  userId: string;
  name: string;
  role: UserRole;
  totalBookings: number;
}

export interface BookingsGroupedByUserItem extends BookingsPerUserItem {
  bookings: SummaryBookingItem[];
}

export interface LatestBookingItem extends SummaryBookingItem {
  userName: string | null;
}

/** Domain shape for the Owner/Admin reporting endpoint. */
export interface SummaryReport {
  totals: {
    totalBookings: number;
    totalUsers: number;
  };
  bookingsPerUser: BookingsPerUserItem[];
  bookingsGroupedByUser: BookingsGroupedByUserItem[];
  latestBooking: LatestBookingItem | null;
}
