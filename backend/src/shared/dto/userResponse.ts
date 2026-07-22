import type { UserRole } from '../types/roles';

export interface UserResponseDto {
  id: string;
  name: string;
  role: UserRole;
}

export function toUserResponseDto(user: {
  id: string;
  name: string;
  role: UserRole;
}): UserResponseDto {
  return {
    id: user.id,
    name: user.name,
    role: user.role,
  };
}
