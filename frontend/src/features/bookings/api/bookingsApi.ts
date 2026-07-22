import { axiosClient, unwrapData } from '@/shared/api/axiosClient';
import type { ApiSuccess, Booking } from '@/shared/types';

export interface CreateBookingInput {
  startTime: string;
  endTime: string;
}

/** Bookings API service — transport only. */
export const bookingsApi = {
  async list(): Promise<Booking[]> {
    const { data } = await axiosClient.get<ApiSuccess<Booking[]>>('/bookings');
    return unwrapData(data);
  },

  async create(input: CreateBookingInput): Promise<Booking> {
    const { data } = await axiosClient.post<ApiSuccess<Booking>>('/bookings', input);
    return unwrapData(data);
  },

  async remove(id: string): Promise<Booking> {
    const { data } = await axiosClient.delete<ApiSuccess<Booking>>(`/bookings/${id}`);
    return unwrapData(data);
  },
};
