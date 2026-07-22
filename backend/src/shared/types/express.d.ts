import type { AuthUser } from './authUser';

declare global {
  namespace Express {
    interface Request {
      /** Populated by authMiddleware from X-User-Id + DB lookup. */
      currentUser?: AuthUser;
    }
  }
}

export {};
