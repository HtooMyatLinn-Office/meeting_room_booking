import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { AppError } from '../../shared/errors/AppError';
import {
  toUserResponseDto,
  type CreateUserDto,
  type DeleteUserResponseDto,
  type UpdateUserRoleDto,
} from './users.dto';
import { usersService } from './users.service';

function requireActor(req: Request) {
  if (!req.currentUser) {
    throw AppError.unauthorized('Please sign in by selecting a user account.');
  }
  return req.currentUser;
}

export const usersController = {
  async list(req: Request, res: Response): Promise<void> {
    const users = await usersService.listUsers(requireActor(req));
    res.status(StatusCodes.OK).json({
      success: true,
      data: users.map(toUserResponseDto),
    });
  },

  async create(req: Request, res: Response): Promise<void> {
    const body = req.body as CreateUserDto;
    const user = await usersService.createUser(requireActor(req), body);
    res.status(StatusCodes.CREATED).json({
      success: true,
      data: toUserResponseDto(user),
    });
  },

  async remove(req: Request, res: Response): Promise<void> {
    const actor = requireActor(req);
    const { id } = req.params as { id: string };
    const result = await usersService.deleteUser(id, actor);
    const payload: DeleteUserResponseDto = {
      id: result.user.id,
      deletedBookingsCount: result.deletedBookingsCount,
    };

    res.status(StatusCodes.OK).json({
      success: true,
      data: payload,
    });
  },

  async updateRole(req: Request, res: Response): Promise<void> {
    const actor = requireActor(req);
    const { id } = req.params as { id: string };
    const body = req.body as UpdateUserRoleDto;
    const user = await usersService.updateUserRole(id, body, actor);

    res.status(StatusCodes.OK).json({
      success: true,
      data: toUserResponseDto(user),
    });
  },
};
