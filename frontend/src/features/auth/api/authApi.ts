import { axiosClient, unwrapData } from '@/shared/api/axiosClient';
import type { ApiSuccess, User } from '@/shared/types';

/** Auth API service — no UI / React concerns. */
export const authApi = {
  async listUsers(): Promise<User[]> {
    const { data } = await axiosClient.get<ApiSuccess<User[]>>('/auth/users', {
      headers: { 'X-Skip-Auth': '1' },
    });
    return unwrapData(data);
  },

  async login(userId: string): Promise<User> {
    const { data } = await axiosClient.post<ApiSuccess<User>>(
      '/auth/login',
      { userId },
      { headers: { 'X-Skip-Auth': '1' } },
    );
    return unwrapData(data);
  },

  async me(): Promise<User> {
    const { data } = await axiosClient.get<ApiSuccess<User>>('/auth/me');
    return unwrapData(data);
  },
};
