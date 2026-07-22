import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { AppError } from '../../shared/errors/AppError';
import { toUserResponseDto } from '../../shared/dto/userResponse';
import { authService } from './auth.service';
import type { LoginRequestDto } from './auth.dto';

export const authController = {
  async listUsers(_req: Request, res: Response): Promise<void> {
    const users = await authService.listSelectableUsers();
    res.status(StatusCodes.OK).json({
      success: true,
      data: users.map(toUserResponseDto),
    });
  },

  async login(req: Request, res: Response): Promise<void> {
    const body = req.body as LoginRequestDto;
    const user = await authService.login(body.userId);
    res.status(StatusCodes.OK).json({
      success: true,
      data: toUserResponseDto(user),
    });
  },

  async me(req: Request, res: Response): Promise<void> {
    if (!req.currentUser) {
      throw AppError.unauthorized();
    }
    const user = authService.getCurrentUser(req.currentUser);
    res.status(StatusCodes.OK).json({
      success: true,
      data: toUserResponseDto(user),
    });
  },
};
