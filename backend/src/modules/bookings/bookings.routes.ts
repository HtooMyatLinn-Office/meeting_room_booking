import { Router } from 'express';
import { asyncHandler } from '../../shared/utils/asyncHandler';
import { authMiddleware } from '../../shared/middleware/authMiddleware';
import { requirePermission, requireAnyPermission } from '../../shared/middleware/requirePermission';
import { validateRequest } from '../../shared/middleware/validateRequest';
import { Permission } from '../../shared/auth/permissions';
import { bookingsController } from './bookings.controller';
import { bookingsValidation } from './bookings.validation';

const bookingsRouter = Router();

bookingsRouter.use(authMiddleware);

bookingsRouter.get(
  '/',
  requirePermission(Permission.BookingView),
  asyncHandler(bookingsController.list),
);

bookingsRouter.post(
  '/',
  requirePermission(Permission.BookingCreate),
  validateRequest({ body: bookingsValidation.createBody }),
  asyncHandler(bookingsController.create),
);

bookingsRouter.delete(
  '/:id',
  requireAnyPermission(Permission.BookingDeleteOwn, Permission.BookingDeleteAny),
  validateRequest({ params: bookingsValidation.idParams }),
  asyncHandler(bookingsController.remove),
);

export { bookingsRouter };
