# Backend Permissions

Permissions are enforced **only on the server**. The frontend may hide buttons; it never grants access.

## Model

1. `authMiddleware` loads the user from MongoDB using `X-User-Id`
2. `requirePermission` / `requireAnyPermission` checks the DB role against `ROLE_PERMISSIONS`
3. Services call `assertPermission` / `assertCanDeleteBooking` again (defense in depth)

Client-sent roles are ignored.

## Permission matrix

| Permission | User | Owner | Admin |
| ---------- | ---- | ----- | ----- |
| `booking:create` | ✓ | ✓ | ✓ |
| `booking:view` | ✓ | ✓ | ✓ |
| `booking:delete:own` | ✓ | ✓ | ✓ |
| `booking:delete:any` | | ✓ | ✓ |
| `booking:summary` | | ✓ | ✓ |
| `booking:grouped` | | ✓ | ✓ |
| `user:create` | | | ✓ |
| `user:view` | | | ✓ |
| `user:delete` | | | ✓ |
| `user:update-role` | | | ✓ |

Admin = **everything**.

## Reusable middleware

```ts
requirePermission(Permission.BookingCreate)
requireAnyPermission(Permission.BookingDeleteOwn, Permission.BookingDeleteAny)
```

Source: `backend/src/shared/middleware/requirePermission.ts`  
Matrix: `backend/src/shared/auth/permissions.ts`  
Helpers: `backend/src/shared/auth/authorize.ts`

## Summary endpoints (owner/admin)

| Method | Path | Permission |
| ------ | ---- | ---------- |
| GET | `/api/v1/summary` | `booking:summary` **and** `booking:grouped` |

Returns totals, bookings per user, bookings grouped by user, and latest booking.
See `docs/SUMMARY_AGGREGATION.md`.
