import { UserRole } from '../../shared/types/roles';
import { usersRepository } from './users.repository';

/**
 * Seeds three demo accounts (one per role) when the users collection is empty.
 * Assumption: take-home auth has no registration flow yet — demo users enable "select account".
 */
export async function seedUsersIfEmpty(): Promise<void> {
  const count = await usersRepository.count();
  if (count > 0) {
    return;
  }

  await usersRepository.createMany([
    { name: 'Ada Admin', role: UserRole.Admin },
    { name: 'Olivia Owner', role: UserRole.Owner },
    { name: 'Uma User', role: UserRole.User },
  ]);

  console.log('[seed] Created demo users: Ada Admin, Olivia Owner, Uma User');
}
