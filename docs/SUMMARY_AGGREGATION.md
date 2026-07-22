# Summary Aggregation

## Endpoint

`GET /api/v1/summary` — Owner/Admin only (`booking:summary`)

## Response (frontend-oriented)

```json
{
  "success": true,
  "data": {
    "totals": { "totalBookings": 0, "totalUsers": 0 },
    "bookingsPerUser": [
      { "userId": "...", "name": "...", "role": "user", "totalBookings": 2 }
    ],
    "bookingsGroupedByUser": [
      {
        "userId": "...",
        "name": "...",
        "role": "user",
        "totalBookings": 2,
        "bookings": [
          {
            "id": "...",
            "userId": "...",
            "startTime": "2026-08-01T10:00:00.000Z",
            "endTime": "2026-08-01T11:00:00.000Z",
            "createdAt": "..."
          }
        ]
      }
    ],
    "latestBooking": {
      "id": "...",
      "userId": "...",
      "userName": "...",
      "startTime": "...",
      "endTime": "...",
      "createdAt": "..."
    }
  }
}
```

`latestBooking` is `null` when there are no bookings.

---

## Pipeline 1 — users + bookings (`UserModel.aggregate`)

Goal: one pass that produces **total users**, **total bookings**, **bookings per user**, and **bookings grouped by user** (including users with zero bookings).

| Stage | Purpose |
| ----- | ------- |
| `$sort: { name: 1 }` | Stable alphabetical order for the UI |
| `$lookup` from `bookings` on `_id` → `userId` | Attach each user's bookings (left join; empty array if none) |
| `$addFields` | `totalBookings = $size(bookings)`; sort each user's bookings by `startTime` via `$sortArray` |
| `$facet` | Split into two output streams without rescanning: |
| → `totals` | `$group` → sum users (`1`) and sum `totalBookings` |
| → `users` | `$project` name/role/counts + mapped booking fields |

Why start from **users** (not bookings)? So users with **0 bookings** still appear in `bookingsPerUser` / `bookingsGroupedByUser`.

---

## Pipeline 2 — latest booking (`BookingModel.aggregate`)

| Stage | Purpose |
| ----- | ------- |
| `$sort: { createdAt: -1 }` | Newest first |
| `$limit: 1` | Single latest document |
| `$lookup` from `users` | Resolve creator name for the UI |
| `$addFields` / `$project` | Flatten `userName` and keep only DTO fields |

This is separate because “latest across the whole collection” is cleaner (and index-friendly on `createdAt`) than deriving it from the per-user facet.

---

## Indexes used

- `bookings.userId_1_startTime_1` — supports `$lookup` / per-user listing
- `bookings.createdAt_-1` — supports latest-booking sort
