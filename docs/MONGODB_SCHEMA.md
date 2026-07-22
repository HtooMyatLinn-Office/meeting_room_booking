# MongoDB Schema Design

Complete persistence design for the Meeting Room Booking System. APIs are not implemented yet.

## Entities

### User (`users`)

| Field | BSON type | Required | Notes |
| ----- | --------- | -------- | ----- |
| `_id` | ObjectId | yes | Spec `id` — exposed as `id` via toJSON/toObject |
| `name` | String | yes | Trimmed, 1–100 chars |
| `role` | String (enum) | yes | `admin` \| `owner` \| `user` |

No `createdAt` / `updatedAt` — not required by the brief.

### Booking (`bookings`)

| Field | BSON type | Required | Notes |
| ----- | --------- | -------- | ----- |
| `_id` | ObjectId | yes | Spec `id` |
| `userId` | ObjectId | yes | Ref → `User`; creator of the booking |
| `startTime` | Date | yes | UTC |
| `endTime` | Date | yes | UTC; must be **strictly after** `startTime` |
| `createdAt` | Date | yes | Set by Mongoose timestamps |

No `updatedAt` — bookings are immutable except delete in this design.

---

## Enums

```ts
enum UserRole {
  Admin = 'admin',
  Owner = 'owner',
  User = 'user',
}
```

Stored as lowercase strings so API payloads and DB values stay aligned.

---

## Indexes

### `users`

| Index | Keys | Why it exists |
| ----- | ---- | ------------- |
| `role_1` | `{ role: 1 }` | Admin lists / filters by role; cheap role-scoped queries and `$match` in role-aware aggregations |
| `name_1` | `{ name: 1 }` | Auth user picker and admin name lookup without a collection scan. **Not unique** — brief does not require unique names |

### `bookings`

| Index | Keys | Why it exists |
| ----- | ---- | ------------- |
| `startTime_1_endTime_1` | `{ startTime: 1, endTime: 1 }` | **Overlap detection** on create: `startTime < newEnd AND endTime > newStart`. Supports identical, partial, and nested conflict checks without scanning every booking |
| `userId_1_startTime_1` | `{ userId: 1, startTime: 1 }` | Owner summary (group by user), cascade-delete on user removal, “own booking” ownership checks, per-user chronological lists |
| `createdAt_-1` | `{ createdAt: -1 }` | Recent-activity style listing ordered by creation time |

---

## Validation layers

1. **Mongoose schema** (this step): required fields, enum role, string length, ObjectId shape, `endTime > startTime`
2. **Service layer** (later): overlap rules, RBAC, cascade delete policy
3. **HTTP Zod** (later): request DTO validation at the API boundary

---

## Time assumptions

- All times stored as UTC `Date`
- Valid interval: `startTime < endTime` (schema-enforced)
- Back-to-back policy (`[A,B)` then `[B,C)` allowed) will be enforced in the booking service when APIs are implemented — not as a unique index (MongoDB cannot express interval exclusion solely with a unique index)

---

## Referential integrity

- `bookings.userId` references `users._id`
- Mongoose `ref: 'User'` enables populate later
- DB-level cascade is **not** used; planned app policy on user delete: delete that user’s bookings (implemented in the users service later)

---

## Source files

| Concern | Path |
| ------- | ---- |
| Role enum | `backend/src/shared/types/roles.ts` |
| User interfaces | `backend/src/modules/users/users.types.ts` |
| User model | `backend/src/modules/users/users.model.ts` |
| Booking interfaces | `backend/src/modules/bookings/bookings.types.ts` |
| Booking model | `backend/src/modules/bookings/bookings.model.ts` |
