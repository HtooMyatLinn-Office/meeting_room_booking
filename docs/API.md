# API Reference

HTTP API for the **Meeting Room Booking System**.

| Item | Value |
| ---- | ----- |
| Base URL (local) | `http://localhost:4000` |
| API prefix | `/api/v1` |
| Format | JSON |
| Auth header | `X-User-Id: <24-char MongoDB ObjectId>` |

Related docs:

- [PERMISSIONS.md](./PERMISSIONS.md) — role permission matrix
- [BOOKING_OVERLAP.md](./BOOKING_OVERLAP.md) — overlap algorithm & time rules
- [FRONTEND_API_LAYER.md](./FRONTEND_API_LAYER.md) — how the React app calls this API
- [API_FOLDER_ORGANIZATION.md](./API_FOLDER_ORGANIZATION.md) — backend code layout

---

## Conventions

### Success response

All successful responses use:

```json
{
  "success": true,
  "data": { }
}
```

HTTP status: `200 OK`, or `201 Created` for resource creation.

### Error response

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable message",
    "details": { }
  }
}
```

### Error codes

| Code | HTTP status | When |
| ---- | ----------- | ---- |
| `VALIDATION_ERROR` | 400 | Invalid body, params, or business rule (e.g. max duration) |
| `UNAUTHORIZED` | 401 | Missing/invalid `X-User-Id`, or user not found |
| `FORBIDDEN` | 403 | Authenticated but lacking permission |
| `NOT_FOUND` | 404 | Resource does not exist |
| `CONFLICT` | 409 | e.g. last admin delete, role change blocked |
| `BOOKING_OVERLAP` | 409 | New booking overlaps an existing reservation |
| `INTERNAL_ERROR` | 500 | Unexpected server error |

### Authentication

This is a **take-home auth model** (not production-grade):

1. `GET /api/v1/auth/users` — list accounts for the login picker (public)
2. Client stores selected user id (e.g. in `localStorage`)
3. Authenticated requests send:

   ```http
   X-User-Id: 507f1f77bcf86cd799439011
   ```

4. Server loads the user from MongoDB and uses the **stored role** — never trusts a client-sent role.

Optional: `POST /api/v1/auth/login` with `{ "userId" }` validates the account exists and returns the user DTO.

### Datetimes

- Request/response datetimes are **ISO-8601 UTC strings** (e.g. `2026-08-01T10:00:00.000Z`)
- Input **must** include timezone: `Z` or offset (`+07:00`)
- Bookings use half-open intervals `[startTime, endTime)` — see [BOOKING_OVERLAP.md](./BOOKING_OVERLAP.md)

### IDs

Path and body ids must be **24-character hexadecimal MongoDB ObjectIds**.

---

## Health

### `GET /health`

No authentication.

**Response `200`**

```json
{
  "success": true,
  "data": { "status": "ok" }
}
```

---

## Auth

Base path: `/api/v1/auth`

### `GET /auth/users`

List all users for the login screen.

| | |
| - | - |
| **Auth** | None (public) |
| **Permission** | — |

**Response `200`** — array of users:

```json
{
  "success": true,
  "data": [
    { "id": "...", "name": "Ada Admin", "role": "admin" },
    { "id": "...", "name": "Uma User", "role": "user" }
  ]
}
```

---

### `POST /auth/login`

Validate a user id and return the account (optional; frontend may skip and only set `X-User-Id`).

| | |
| - | - |
| **Auth** | None |

**Request body**

```json
{
  "userId": "507f1f77bcf86cd799439011"
}
```

**Response `200`**

```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Ada Admin",
    "role": "admin"
  }
}
```

**Errors:** `400` invalid id · `404` user not found

---

### `GET /auth/me`

Return the currently authenticated user (role from database).

| | |
| - | - |
| **Auth** | `X-User-Id` required |

**Response `200`** — same shape as login `data`.

**Errors:** `401` if header missing or user not found

---

## Users (Admin)

Base path: `/api/v1/users`

All routes require `X-User-Id` and **admin** permissions.

| Method | Path | Permission |
| ------ | ---- | ---------- |
| `GET` | `/users` | `user:view` |
| `POST` | `/users` | `user:create` |
| `DELETE` | `/users/:id` | `user:delete` |
| `PATCH` | `/users/:id/role` | `user:update-role` |

---

### `GET /users`

List all users.

**Response `200`**

```json
{
  "success": true,
  "data": [
    { "id": "...", "name": "Ada Admin", "role": "admin" }
  ]
}
```

---

### `POST /users`

Create a user.

**Request body**

| Field | Type | Rules |
| ----- | ---- | ----- |
| `name` | string | 1–100 chars, trimmed |
| `role` | string | `admin` \| `owner` \| `user` |

```json
{
  "name": "New User",
  "role": "user"
}
```

**Response `201`**

```json
{
  "success": true,
  "data": {
    "id": "...",
    "name": "New User",
    "role": "user"
  }
}
```

---

### `DELETE /users/:id`

Delete a user and **cascade-delete all their bookings**.

**Path params:** `id` — user ObjectId

**Response `200`**

```json
{
  "success": true,
  "data": {
    "id": "...",
    "deletedBookingsCount": 3
  }
}
```

**Business rules**

- Cannot delete your own account → `403`
- Cannot delete the last admin → `409`
- User not found → `404`

**Policy:** Bookings are removed first so the shared room has no orphaned reservations.

---

### `PATCH /users/:id/role`

Change a user's role.

**Path params:** `id` — user ObjectId

**Request body**

```json
{
  "role": "owner"
}
```

**Response `200`** — updated user DTO.

**Business rules**

- Cannot demote the last admin → `409`

---

## Bookings

Base path: `/api/v1/bookings`

All routes require `X-User-Id`.

| Method | Path | Permission |
| ------ | ---- | ---------- |
| `GET` | `/bookings` | `booking:view` |
| `POST` | `/bookings` | `booking:create` |
| `DELETE` | `/bookings/:id` | `booking:delete:own` **or** `booking:delete:any` |

---

### `GET /bookings`

List all bookings (entire room schedule), sorted by start time.

**Response `200`**

```json
{
  "success": true,
  "data": [
    {
      "id": "...",
      "userId": "...",
      "startTime": "2026-08-01T03:00:00.000Z",
      "endTime": "2026-08-01T04:00:00.000Z",
      "createdAt": "2026-07-30T12:00:00.000Z"
    }
  ]
}
```

---

### `POST /bookings`

Create a booking for the authenticated user.

**Request body**

| Field | Type | Rules |
| ----- | ---- | ----- |
| `startTime` | ISO datetime | With timezone; must be before `endTime` |
| `endTime` | ISO datetime | With timezone |

```json
{
  "startTime": "2026-08-01T03:00:00.000Z",
  "endTime": "2026-08-01T04:30:00.000Z"
}
```

**Response `201`** — created booking DTO (same fields as list item).

**Validation & business rules**

| Rule | Error |
| ---- | ----- |
| `startTime` ≥ `endTime` | `400` `VALIDATION_ERROR` |
| Overlaps existing booking | `409` `BOOKING_OVERLAP` |
| Duration > 3 hours (user/owner) | `400` `Maximum booking duration is 3 hours` |
| Duration unlimited (admin) | — |

Overlap uses half-open intervals; **back-to-back** bookings are allowed (e.g. `[10:00,11:00)` then `[11:00,12:00)`).

**Example overlap error**

```json
{
  "success": false,
  "error": {
    "code": "BOOKING_OVERLAP",
    "message": "This booking overlaps an existing reservation (...). Back-to-back times are allowed; overlapping times are not.",
    "details": {
      "conflictingBookingId": "...",
      "conflictingStartTime": "...",
      "conflictingEndTime": "...",
      "candidateStartTime": "...",
      "candidateEndTime": "..."
    }
  }
}
```

---

### `DELETE /bookings/:id`

Delete a booking.

**Path params:** `id` — booking ObjectId

**Permission logic**

| Role | Can delete |
| ---- | ---------- |
| `user` | Own bookings only |
| `owner`, `admin` | Any booking |

**Response `200`** — deleted booking DTO.

**Errors:** `403` not owner · `404` not found

---

## Summary (Owner / Admin)

Base path: `/api/v1/summary`

### `GET /summary`

Usage report: totals, per-user counts, grouped bookings, latest booking.

| | |
| - | - |
| **Auth** | `X-User-Id` required |
| **Permission** | `booking:summary` and `booking:grouped` (owner + admin) |

**Response `200`**

```json
{
  "success": true,
  "data": {
    "totals": {
      "totalBookings": 12,
      "totalUsers": 3
    },
    "bookingsPerUser": [
      {
        "userId": "...",
        "name": "Uma User",
        "role": "user",
        "totalBookings": 5
      }
    ],
    "bookingsGroupedByUser": [
      {
        "userId": "...",
        "name": "Uma User",
        "role": "user",
        "totalBookings": 5,
        "bookings": [
          {
            "id": "...",
            "userId": "...",
            "startTime": "2026-08-01T03:00:00.000Z",
            "endTime": "2026-08-01T04:00:00.000Z",
            "createdAt": "2026-07-30T12:00:00.000Z"
          }
        ]
      }
    ],
    "latestBooking": {
      "id": "...",
      "userId": "...",
      "userName": "Uma User",
      "startTime": "...",
      "endTime": "...",
      "createdAt": "..."
    }
  }
}
```

`latestBooking` is `null` when there are no bookings.

**Errors:** `403` if role is `user`

---

## Permission quick reference

| Capability | User | Owner | Admin |
| ---------- | ---- | ----- | ----- |
| `GET /auth/users` | ✓ (public) | ✓ | ✓ |
| `GET/POST /bookings` | ✓ | ✓ | ✓ |
| Delete own booking | ✓ | ✓ | ✓ |
| Delete any booking | | ✓ | ✓ |
| `GET /summary` | | ✓ | ✓ |
| User CRUD | | | ✓ |

Full matrix: [PERMISSIONS.md](./PERMISSIONS.md).

---

## Example requests (curl)

**List login accounts**

```bash
curl http://localhost:4000/api/v1/auth/users
```

**Create booking (as authenticated user)**

```bash
curl -X POST http://localhost:4000/api/v1/bookings \
  -H "Content-Type: application/json" \
  -H "X-User-Id: YOUR_USER_ID" \
  -d '{
    "startTime": "2026-08-01T10:00:00.000Z",
    "endTime": "2026-08-01T11:00:00.000Z"
  }'
```

**Admin: create user**

```bash
curl -X POST http://localhost:4000/api/v1/users \
  -H "Content-Type: application/json" \
  -H "X-User-Id: ADMIN_USER_ID" \
  -d '{ "name": "Test User", "role": "user" }'
```

**Owner: summary**

```bash
curl http://localhost:4000/api/v1/summary \
  -H "X-User-Id: OWNER_USER_ID"
```

---

## Endpoint index

| Method | Path | Auth | Roles |
| ------ | ---- | ---- | ----- |
| `GET` | `/health` | — | — |
| `GET` | `/api/v1/auth/users` | — | Public |
| `POST` | `/api/v1/auth/login` | — | Public |
| `GET` | `/api/v1/auth/me` | ✓ | All |
| `GET` | `/api/v1/users` | ✓ | Admin |
| `POST` | `/api/v1/users` | ✓ | Admin |
| `DELETE` | `/api/v1/users/:id` | ✓ | Admin |
| `PATCH` | `/api/v1/users/:id/role` | ✓ | Admin |
| `GET` | `/api/v1/bookings` | ✓ | All |
| `POST` | `/api/v1/bookings` | ✓ | All |
| `DELETE` | `/api/v1/bookings/:id` | ✓ | Own / Owner / Admin |
| `GET` | `/api/v1/summary` | ✓ | Owner, Admin |

---

## Versioning

Current version: **`v1`** (path prefix `/api/v1`). Breaking changes should introduce `/api/v2`.
