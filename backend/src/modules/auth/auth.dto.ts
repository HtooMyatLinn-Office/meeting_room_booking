import { z } from 'zod';
import { objectIdSchema } from '../../shared/validation/schemas';
import type { UserResponseDto } from '../../shared/dto/userResponse';

export const loginRequestSchema = z.object({
  userId: objectIdSchema('Invalid user id'),
});

export type LoginRequestDto = z.infer<typeof loginRequestSchema>;

export type { UserResponseDto };
