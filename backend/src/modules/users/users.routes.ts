import { Router } from 'express';
import { asyncHandler } from '../../shared/utils/asyncHandler';
import { authMiddleware } from '../../shared/middleware/authMiddleware';
import { requirePermission } from '../../shared/middleware/requirePermission';
import { validateRequest } from '../../shared/middleware/validateRequest';
import { Permission } from '../../shared/auth/permissions';
import { usersController } from './users.controller';
import { usersValidation } from './users.validation';

const usersRouter = Router();

usersRouter.use(authMiddleware);

usersRouter.get(
  '/',
  requirePermission(Permission.UserView),
  asyncHandler(usersController.list),
);

usersRouter.post(
  '/',
  requirePermission(Permission.UserCreate),
  validateRequest({ body: usersValidation.createBody }),
  asyncHandler(usersController.create),
);

usersRouter.delete(
  '/:id',
  requirePermission(Permission.UserDelete),
  validateRequest({ params: usersValidation.idParams }),
  asyncHandler(usersController.remove),
);

usersRouter.patch(
  '/:id/role',
  requirePermission(Permission.UserUpdateRole),
  validateRequest({
    params: usersValidation.idParams,
    body: usersValidation.updateRoleBody,
  }),
  asyncHandler(usersController.updateRole),
);

export { usersRouter };
