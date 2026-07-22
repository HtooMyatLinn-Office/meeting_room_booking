import { axiosClient, unwrapData } from '@/shared/api/axiosClient';
import type { ApiSuccess, User, UserRole } from '@/shared/types';

export interface CreateUserInput {
  name: string;
  role: UserRole;
}

export interface DeleteUserResult {
  id: string;
  deletedBookingsCount: number;
}

/** Users API service — transport only. */
export const usersApi = {
  async list(): Promise<User[]> {
    const { data } = await axiosClient.get<ApiSuccess<User[]>>('/users');
    return unwrapData(data);
  },

  async create(input: CreateUserInput): Promise<User> {
    const { data } = await axiosClient.post<ApiSuccess<User>>('/users', input);
    return unwrapData(data);
  },

  async remove(id: string): Promise<DeleteUserResult> {
    const { data } = await axiosClient.delete<ApiSuccess<DeleteUserResult>>(`/users/${id}`);
    return unwrapData(data);
  },

  async updateRole(id: string, role: UserRole): Promise<User> {
    const { data } = await axiosClient.patch<ApiSuccess<User>>(`/users/${id}/role`, { role });
    return unwrapData(data);
  },
};
