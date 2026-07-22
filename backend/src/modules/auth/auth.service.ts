import { AppError } from '../../shared/errors/AppError';
import type { User } from '../users/users.types';
import { usersRepository } from '../users/users.repository';

export const authService = {
  /** Public: accounts available for the no-password "select user" login. */
  async listSelectableUsers(): Promise<User[]> {
    return usersRepository.findAll();
  },

  /**
   * Validates the selected account exists and returns the DB user (including role).
   * No password — identity is the user id alone (take-home assumption).
   */
  async login(userId: string): Promise<User> {
    const user = await usersRepository.findById(userId);
    if (!user) {
      throw AppError.notFound('No account found for that user id. Choose a user from the list.');
    }
    return user;
  },

  /** Returns the authenticated user already resolved by authMiddleware. */
  getCurrentUser(user: User): User {
    return user;
  },
};
