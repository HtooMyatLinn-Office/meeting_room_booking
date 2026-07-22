import { z } from 'zod';
import { USER_ROLES, UserRole } from '../../shared/types/roles';
import { objectIdSchema } from '../../shared/validation/schemas';

export const createUserBodySchema = z.object({
  name: z
    .string({ required_error: 'name is required' })
    .trim()
    .min(1, 'name must be at least 1 character')
    .max(100, 'name must be at most 100 characters'),
  role: z.nativeEnum(UserRole, {
    errorMap: () => ({ message: `role must be one of: ${USER_ROLES.join(', ')}` }),
  }),
});

export const updateUserRoleBodySchema = z.object({
  role: z.nativeEnum(UserRole, {
    errorMap: () => ({ message: `role must be one of: ${USER_ROLES.join(', ')}` }),
  }),
});

export const userIdParamsSchema = z.object({
  id: objectIdSchema('Invalid user id'),
});

export const usersValidation = {
  createBody: createUserBodySchema,
  updateRoleBody: updateUserRoleBodySchema,
  idParams: userIdParamsSchema,
};
