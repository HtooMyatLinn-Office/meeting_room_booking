import type { NextFunction, Request, Response } from 'express';
import type { UserRole } from '../types/roles';
import { AppError } from '../errors/AppError';

/**
 * Role gate (coarse). Prefer `requirePermission` for new routes.
 * Role always comes from req.currentUser (DB-backed via authMiddleware).
 */
export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.currentUser) {
      next(AppError.unauthorized());
      return;
    }

    if (!allowedRoles.includes(req.currentUser.role)) {
      next(
        AppError.forbidden(
          `Requires one of roles: ${allowedRoles.join(', ')}. Current role: ${req.currentUser.role}`,
        ),
      );
      return;
    }

    next();
  };
}
