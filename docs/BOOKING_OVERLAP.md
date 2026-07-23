# Booking Overlap Algorithm

## Interval model

Bookings are treated as **half-open intervals** in UTC:

```
[startTime, endTime)
```

- `startTime` is inclusive
- `endTime` is exclusive for overlap purposes
- All comparisons use epoch milliseconds (`Date#getTime()`), so local timezone never affects results

## Validity rules

```
startTime < endTime
duration ≤ 3 hours (user and owner only; admin has no limit)
```

Interval checks run in `bookingOverlapService.assertValidInterval`. Role-based duration limits run in `shared/booking/bookingRules.assertValidBookingDuration` (called from `bookings.service`). Zod validates request shape and `startTime < endTime`. The UI mirrors the same overlap rules and role-based duration limits for immediate feedback.

## Overlap predicate

Two intervals `A` and `B` overlap if and only if:

```
A.start < B.end  AND  B.start < A.end
```

### Case coverage

| Case | Example | Result |
| ---- | ------- | ------ |
| Identical | `[10,12)` vs `[10,12)` | Overlap |
| Partial | `[10,12)` vs `[11,13)` | Overlap |
| Contained | `[10,14)` vs `[11,12)` | Overlap |
| Back-to-back | `[10,12)` vs `[12,14)` | **Allowed** (`12 < 12` is false) |
| Disjoint | `[10,11)` vs `[12,13)` | Allowed |

## MongoDB query

```js
{
  startTime: { $lt: candidateEnd },
  endTime:   { $gt: candidateStart }
}
```

This matches the same predicate and uses the `{ startTime: 1, endTime: 1 }` index.

## Where it lives

Reusable pure logic: `backend/src/shared/services/bookingOverlap.ts`  
Wiring + permissions: `backend/src/modules/bookings/bookings.service.ts`
