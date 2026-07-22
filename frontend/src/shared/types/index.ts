export type UserRole = 'admin' | 'owner' | 'user';

export interface User {
  id: string;
  name: string;
  role: UserRole;
}

export interface Booking {
  id: string;
  userId: string;
  startTime: string;
  endTime: string;
  createdAt: string;
}

export interface SummaryReport {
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
    bookings: Booking[];
  }>;
  latestBooking: (Booking & { userName: string | null }) | null;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiErrorBody {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiFailure {
  success: false;
  error: ApiErrorBody;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;
