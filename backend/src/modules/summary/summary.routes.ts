import { Router } from 'express';
import { asyncHandler } from '../../shared/utils/asyncHandler';
import { authMiddleware } from '../../shared/middleware/authMiddleware';
import { requirePermission } from '../../shared/middleware/requirePermission';
import { Permission } from '../../shared/auth/permissions';
import { summaryController } from './summary.controller';

const summaryRouter = Router();

summaryRouter.use(authMiddleware);

/**
 * GET /api/v1/summary
 * Owner/Admin reporting (totals, per-user counts, grouped bookings, latest).
 * Requires both summary + grouped permissions (both roles that need reporting have them).
 */
summaryRouter.get(
  '/',
  requirePermission(Permission.BookingSummary, Permission.BookingGrouped),
  asyncHandler(summaryController.getReport),
);

export { summaryRouter };
