const STORAGE_KEY = 'meeting.currentUserId';

/** Client-side identity storage for the X-User-Id header (no JWT). */
export function getStoredUserId(): string | null {
  return localStorage.getItem(STORAGE_KEY);
}

export function setStoredUserId(userId: string | null): void {
  if (userId) {
    localStorage.setItem(STORAGE_KEY, userId);
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}
