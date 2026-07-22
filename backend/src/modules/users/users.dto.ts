import type { z } from 'zod';
import type { createUserBodySchema, updateUserRoleBodySchema } from './users.validation';
import {
  toUserResponseDto,
  type UserResponseDto,
} from '../../shared/dto/userResponse';

export type CreateUserDto = z.infer<typeof createUserBodySchema>;
export type UpdateUserRoleDto = z.infer<typeof updateUserRoleBodySchema>;

export type { UserResponseDto };
export { toUserResponseDto };

export interface DeleteUserResponseDto {
  id: string;
  deletedBookingsCount: number;
}
