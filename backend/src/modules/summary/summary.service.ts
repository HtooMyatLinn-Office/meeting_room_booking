import type { AuthUser } from '../../shared/types/authUser';
import { assertPermission } from '../../shared/auth/authorize';
import { Permission } from '../../shared/auth/permissions';
import type { SummaryReport } from './summary.types';
import { summaryRepository } from './summary.repository';

export const summaryService = {
  async getReport(actor: AuthUser): Promise<SummaryReport> {
    // Combined report includes usage totals and grouped bookings.
    assertPermission(actor, Permission.BookingSummary);
    assertPermission(actor, Permission.BookingGrouped);
    return summaryRepository.getReport();
  },
};
