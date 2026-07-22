import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { AppError } from '../../shared/errors/AppError';
import { toSummaryReportDto } from './summary.dto';
import { summaryService } from './summary.service';

function requireActor(req: Request) {
  if (!req.currentUser) {
    throw AppError.unauthorized();
  }
  return req.currentUser;
}

export const summaryController = {
  async getReport(req: Request, res: Response): Promise<void> {
    const report = await summaryService.getReport(requireActor(req));
    res.status(StatusCodes.OK).json({
      success: true,
      data: toSummaryReportDto(report),
    });
  },
};
