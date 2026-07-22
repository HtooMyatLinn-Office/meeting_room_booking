import { AppError } from '../../shared/errors/AppError';
import type { AuthUser } from '../../shared/types/authUser';
import { UserRole } from '../../shared/types/roles';
import { assertPermission } from '../../shared/auth/authorize';
import { Permission } from '../../shared/auth/permissions';
import { bookingsRepository } from '../bookings/bookings.repository';
import type { CreateUserInput, UpdateUserRoleInput, User } from './users.types';
import { usersRepository } from './users.repository';

export interface DeleteUserResult {
  user: User;
  deletedBookingsCount: number;
}

export const usersService = {
  async listUsers(actor: AuthUser): Promise<User[]> {
    assertPermission(actor, Permission.UserView);
    return usersRepository.findAll();
  },

  async createUser(actor: AuthUser, input: CreateUserInput): Promise<User> {
    assertPermission(actor, Permission.UserCreate);
    return usersRepository.create({
      name: input.name.trim(),
      role: input.role,
    });
  },

  /**
   * Deletes a user and cascade-deletes their bookings.
   * Policy: when an admin deletes a user, that user's bookings are removed first
   * so the shared room has no orphaned reservations.
   */
  async deleteUser(id: string, actor: AuthUser): Promise<DeleteUserResult> {
    assertPermission(actor, Permission.UserDelete);

    if (id === actor.id) {
      throw AppError.forbidden('You cannot delete your own account.');
    }

    const existing = await usersRepository.findById(id);
    if (!existing) {
      throw AppError.notFound('User not found');
    }

    if (existing.role === UserRole.Admin) {
      const adminCount = await usersRepository.countByRole(UserRole.Admin);
      if (adminCount <= 1) {
        throw AppError.conflict('Cannot delete the last admin user');
      }
    }

    const deletedBookingsCount = await bookingsRepository.deleteByUserId(id);
    const deleted = await usersRepository.deleteById(id);
    if (!deleted) {
      throw AppError.notFound('User not found');
    }

    return { user: deleted, deletedBookingsCount };
  },

  async updateUserRole(
    id: string,
    input: UpdateUserRoleInput,
    actor: AuthUser,
  ): Promise<User> {
    assertPermission(actor, Permission.UserUpdateRole);

    const existing = await usersRepository.findById(id);
    if (!existing) {
      throw AppError.notFound('User not found');
    }

    if (existing.role === UserRole.Admin && input.role !== UserRole.Admin) {
      const adminCount = await usersRepository.countByRole(UserRole.Admin);
      if (adminCount <= 1) {
        throw AppError.conflict('Cannot change role of the last admin user');
      }
    }

    const updated = await usersRepository.updateRole(id, input.role);
    if (!updated) {
      throw AppError.notFound('User not found');
    }

    return updated;
  },
};
