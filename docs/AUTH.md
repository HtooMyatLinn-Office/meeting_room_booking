# Authentication Design (Take-home)

## Model

No passwords. No JWT. No sessions on the server.

1. Client loads selectable accounts from `GET /api/v1/auth/users`
2. Client calls `POST /api/v1/auth/login` with `{ userId }`
3. Backend returns that user (id, name, role) from MongoDB
4. Frontend stores the user id in `localStorage` (`meeting.currentUserId`) and keeps the user object in React context
5. Every authenticated API request sends `X-User-Id: <id>`
6. `authMiddleware` loads the user **from the database** and attaches `req.currentUser` (including role)
7. Permission checks use `req.currentUser.role` only — never a role sent by the client

## Endpoints

| Method | Path | Auth | Purpose |
| ------ | ---- | ---- | ------- |
| GET | `/api/v1/auth/users` | Public | List accounts for the picker |
| POST | `/api/v1/auth/login` | Public | Validate selection; return current user |
| GET | `/api/v1/auth/me` | `X-User-Id` | Return current user (role from DB) |

## Assumptions

1. **Identity = knowing a user id** is enough for this assignment. Anyone who can send a valid ObjectId can act as that user. Acceptable because the brief says auth need not be production-grade.
2. **Role is never trusted from the client.** Even if the UI shows a cached role, the server re-reads role from MongoDB on each authenticated request.
3. **Header name** defaults to `X-User-Id` and is configurable via `AUTH_HEADER_NAME`.
4. **Persistence on the client** uses `localStorage` so a refresh restores the selected account via `/auth/me`. Clearing storage or "Switch user" logs out.
5. **Demo users** are seeded automatically when the `users` collection is empty (Ada Admin, Olivia Owner, Uma User) so the picker works without a registration API yet.
6. **Listing users for login is public** so a visitor can choose an account before they have an identity header. Admin user-management APIs (later) will still be role-protected.
7. **`requireRole` middleware** is ready for future booking/admin routes; login itself does not need a role.

## Not in scope

- Passwords, hashing, OAuth, JWT, cookies, refresh tokens
- Impersonation audit trails
- Rate limiting of login attempts
