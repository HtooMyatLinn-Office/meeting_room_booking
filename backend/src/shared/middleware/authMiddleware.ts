import type { NextFunction, Request, Response } from 'express';
import { Types } from 'mongoose';
import { env } from '../../config/env';
import { AppError } from '../errors/AppError';
import { usersRepository } from '../../modules/users/users.repository';
import { asyncHandler } from '../utils/asyncHandler';

/**
 * Resolves the current user from the identity header (default: X-User-Id).
 * Loads role from the database on every request — never trusts a client-sent role.
 */
export const authMiddleware = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const raw =
      req.header(env.AUTH_HEADER_NAME) ??
      req.header(env.AUTH_HEADER_NAME.toLowerCase());

    if (!raw || raw.trim() === '') {
      throw AppError.unauthorized(
        `Missing ${env.AUTH_HEADER_NAME} header. Select a user account first.`,
      );
    }

    const userId = raw.trim();
    if (!Types.ObjectId.isValid(userId) || !/^[a-fA-F0-9]{24}$/.test(userId)) {
      throw AppError.unauthorized('Invalid user id in auth header.');
    }

    const user = await usersRepository.findById(userId);
    if (!user) {
      throw AppError.unauthorized('User not found. Select a valid account.');
    }

    req.currentUser = user;
    next();
  },
);
