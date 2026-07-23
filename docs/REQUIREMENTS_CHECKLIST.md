# Requirements Checklist

Compared against the Meeting Room Booking System assignment brief.

Legend: Done | Fixed in this review | N/A (out of scope for local app)

## Core system

| Requirement | Status | Notes |
| ----------- | ------ | ----- |
| Backend HTTP API (Node.js) | Done | Express + TypeScript |
| Frontend interface | Done | React + Vite + TypeScript |
| Role-based behavior | Done | admin / owner / user |
| Basic administrative management | Done | Admin user CRUD + roles |

## Entities

| Requirement | Status | Notes |
| ----------- | ------ | ----- |
| User: id, name, role | Done | MongoDB + Mongoose |
| Booking: id, userId, startTime, endTime, createdAt | Done | |

## Booking rules

| Requirement | Status | Notes |
| ----------- | ------ | ----- |
| startTime before endTime | Done | Zod + schema + overlap service |
| No overlapping bookings | Done | Half-open intervals; create uses a transaction |
| Role-based max duration (3h user/owner; unlimited admin) | Done | `bookingRules` + slot UI |
| Identical / partial / contained overlaps | Done | `bookingOverlapService` |
| Back-to-back allowed | Done | `[start, end)` — end exclusive |
| Consistent time handling | Done | UTC ISO with required offset/`Z` |
| Clear error responses | Done | Codes + human messages + details |

## Permissions

| Requirement | Status | Notes |
| ----------- | ------ | ----- |
| User: create / view / delete own | Done | |
| User cannot delete others / manage users | Done | |
| Owner: create / view / delete any / summary / grouped | Done | `GET /summary` |
| Owner cannot manage users/roles | Done | |
| Admin: users + roles + all bookings + delete any | Done | |
| User delete behavior defined | Done | Cascade-delete bookings (transactional) |
| All checks enforced on backend | Done | Middleware + service asserts |

## API

| Requirement | Status | Notes |
| ----------- | ------ | ----- |
| User management (admin) | Done | `/api/v1/users` |
| Booking create / list / delete | Done | `/api/v1/bookings` |
| List users | Done | Admin `/users` + public `/auth/users` for login |
| Summary for owner/admin | Done | `/api/v1/summary` |
| Server-side permission checks | Done | |

## Frontend

| Requirement | Status | Notes |
| ----------- | ------ | ----- |
| Select / login as user | Done | No password; `X-User-Id` |
| Display role clearly | Done | `RoleBadge` in header + pages |
| Booking create / view / delete by role | Done | |
| User management (admin only) | Done | |
| Validation & permission errors clear | Fixed | Field errors, overlap details, access-denied page |
| Usable interface | Done | |
| Talks to backend API | Done | Axios |

## Submission (deployment)

| Requirement | Status | Notes |
| ----------- | ------ | ----- |
| Deploy to free host | N/A (local) | Instructions in README; deploy when ready |
| Access instructions | Done | README |

## Gaps fixed in final review

- Stricter UTC datetime validation (offset/`Z` required)
- Shared ObjectId + user DTO helpers (less duplication)
- Friendlier permission / validation / overlap error messages
- Login body validated via middleware + ObjectId
- Summary asserts reporting permissions clearly
- Transactional booking create (overlap race) and user delete cascade
- Frontend: format API error details, access-denied UI, client start&lt;end check, booking delete confirm
- Typing: `UserRole` on badges/DTOs; shared role options
- Removed unused/dead surface where safe; docs refreshed
