import type { NextFunction, Request, Response } from 'express';
import { assertAnyPermission, assertPermission } from '../auth/authorize';
import type { Permission } from '../auth/permissions';
import { AppError } from '../errors/AppError';

function requireAuthenticatedUser(req: Request) {
  if (!req.currentUser) {
    throw AppError.unauthorized('Please sign in by selecting a user account.');
  }
  return req.currentUser;
}

/**
 * Requires the current user (from DB via authMiddleware) to have ALL listed permissions.
 * Never trusts role/permission claims from the client body or headers.
 */
export function requirePermission(...required: Permission[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const user = requireAuthenticatedUser(req);
      for (const permission of required) {
        assertPermission(user, permission);
      }
      next();
    } catch (error) {
      next(error);
    }
  };
}

/**
 * Requires the current user to have at least ONE of the listed permissions.
 */
export function requireAnyPermission(...required: Permission[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const user = requireAuthenticatedUser(req);
      assertAnyPermission(user, required);
      next();
    } catch (error) {
      next(error);
    }
  };
}
