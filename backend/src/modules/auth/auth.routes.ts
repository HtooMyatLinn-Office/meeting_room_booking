import { Router } from 'express';
import { asyncHandler } from '../../shared/utils/asyncHandler';
import { authMiddleware } from '../../shared/middleware/authMiddleware';
import { validateRequest } from '../../shared/middleware/validateRequest';
import { authController } from './auth.controller';
import { authValidation } from './auth.validation';

const authRouter = Router();

/** Public — list accounts for the login picker (no password / no JWT). */
authRouter.get('/users', asyncHandler(authController.listUsers));

/** Public — select an account; returns the current user from the database. */
authRouter.post(
  '/login',
  validateRequest({ body: authValidation.loginBody }),
  asyncHandler(authController.login),
);

/** Authenticated — echo current user; role always reloaded from DB via middleware. */
authRouter.get('/me', authMiddleware, asyncHandler(authController.me));

export { authRouter };
