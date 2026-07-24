# Project Explanation & Specification Alignment

This document explains **what our Meeting Room Booking System does** and **how it meets the assignment brief** in [`projet_description/PROJECT_DESCRIPTION.md`](../projet_description/PROJECT_DESCRIPTION.md).

Use this for demos, submission write-ups, or oral presentations.

---

## Executive summary

We built a full-stack web application for managing reservations of **one shared meeting room**. The system includes:

- A **Node.js HTTP API** (Express + TypeScript + MongoDB)
- A **React frontend** (Vite + TypeScript)
- **Three roles** — Admin, Owner, User — with different permissions
- **Server-enforced** booking rules and access control

The frontend provides a modern reservation interface; the backend is the source of truth for all business rules. The UI may hide actions by role, but **never grants access** — every protected operation is validated on the server.

---

## What the system does

| Actor | Main capabilities |
| ----- | ----------------- |
| **Any signed-in user** | View all bookings, create new reservations |
| **User** | Delete only their own bookings |
| **Owner** | Delete any booking, view usage summary and bookings grouped by user |
| **Admin** | Everything Owner can do, plus create/delete users and change roles |

**Authentication (take-home style):** Users pick an account on the login screen. The client sends `X-User-Id` on each request; the API loads the user from MongoDB and applies permissions from the stored role.

**Demo accounts** (seeded when the database is empty):

- Ada Admin (`admin`)
- Olivia Owner (`owner`)
- Uma User (`user`)

---

## Technology stack

| Layer | Choice |
| ----- | ------ |
| Backend | Node.js, Express, TypeScript |
| Frontend | React, Vite, TypeScript, Axios |
| Database | MongoDB + Mongoose |
| Structure | npm workspaces monorepo (`backend`, `frontend`) |

Backend layering per feature module:

```
routes → controller → service → repository → model
```

---

## Alignment with the project description

Below, each section of the assignment brief is mapped to our implementation.

### 1. Objective

| Requirement | How we meet it |
| ----------- | -------------- |
| Backend HTTP API | Express API under `/api/v1` |
| Frontend interface | React SPA with role-based pages |
| Role-based behavior | Admin / Owner / User with permission matrix |
| Basic admin management | Admin user CRUD + role changes |
| Backend must be Node.js | Express + TypeScript |

---

### 2. Roles & authentication

| Requirement | How we meet it |
| ----------- | -------------- |
| Three roles: Admin, Owner, User | Stored in MongoDB; enforced in `shared/auth/permissions.ts` |
| Design user creation & role assignment | Admin creates users via Users page; roles assigned at create or via PATCH |
| Auth not production-grade | Login = select user; no password/JWT |
| Clearly distinguish roles | Role badges in header; server rejects forbidden actions with clear errors |

---

### 3. Core entities

#### User

| Field | Implementation |
| ----- | ---------------- |
| `id` | MongoDB ObjectId exposed as string in API |
| `name` | String, max 100 chars |
| `role` | `admin` \| `owner` \| `user` |

#### Booking

| Field | Implementation |
| ----- | ---------------- |
| `id` | MongoDB ObjectId |
| `userId` | Reference to creator |
| `startTime` | UTC ISO-8601 datetime |
| `endTime` | UTC ISO-8601 datetime |
| `createdAt` | Set automatically on create |

---

### 4. Booking rules

| Rule | Implementation |
| ---- | -------------- |
| `startTime` before `endTime` | Zod validation + `bookingOverlapService.assertValidInterval` |
| Bookings must not overlap | Half-open interval check before insert; re-check after write |
| Identical ranges | Detected as overlap |
| Partial overlaps | Detected as overlap |
| One range inside another | Detected as overlap |
| Back-to-back allowed | Intervals are `[start, end)` — end is exclusive; `A.end === B.start` is allowed |
| Consistent time handling | Stored/compared in UTC; API requires timezone in input (`Z` or offset); UI displays local time |
| Clear error responses | JSON envelope with `code`, `message`, optional `details` |

**Overlap algorithm:** documented in [`BOOKING_OVERLAP.md`](./BOOKING_OVERLAP.md).

**Example — back-to-back:**

```
Booking A: [10:00, 11:00)  ✓
Booking B: [11:00, 12:00)  ✓  (no conflict)

Booking C: [10:30, 11:30)  ✗  (overlaps A)
```

#### Extension (beyond original brief)

| Rule | Implementation |
| ---- | -------------- |
| Max 3 hours per booking (User/Owner) | `shared/booking/bookingRules.ts` — enforced in API and UI |
| No duration limit (Admin) | Same module; Admin skips max-duration check |

This extension does not break original overlap or permission rules.

---

### 5. Permissions

All permissions are enforced on the **backend** (middleware + service layer). See [`PERMISSIONS.md`](./PERMISSIONS.md).

#### User

| Spec | Our system |
| ---- | ---------- |
| Create booking | ✓ `POST /api/v1/bookings` |
| View all bookings | ✓ `GET /api/v1/bookings` |
| Delete own bookings only | ✓ `DELETE /api/v1/bookings/:id` with ownership check |
| Cannot delete others’ bookings | ✓ Returns `403 Forbidden` |
| Cannot manage users | ✓ Users routes require admin |

#### Owner

| Spec | Our system |
| ---- | ---------- |
| Create / view bookings | ✓ Same as User |
| Delete any booking | ✓ `booking:delete:any` permission |
| View bookings grouped by user | ✓ `GET /api/v1/summary` → `bookingsGroupedByUser` |
| View usage summary | ✓ Totals, per-user counts, latest booking |
| Cannot create/delete users or change roles | ✓ Users API admin-only |

#### Admin

| Spec | Our system |
| ---- | ---------- |
| Create / delete users | ✓ `POST` / `DELETE /api/v1/users` |
| Change user roles | ✓ `PATCH /api/v1/users/:id/role` |
| View all users | ✓ `GET /api/v1/users` |
| View / delete all bookings | ✓ Same as Owner for bookings |
| User delete behavior defined | ✓ **Cascade delete** — see below |

#### User deletion policy

When an **admin deletes a user**:

1. All bookings created by that user are **deleted first**
2. Then the user account is removed
3. The API returns `deletedBookingsCount` so the admin knows how many reservations were removed

**Rationale:** One shared room — orphaned bookings add no value and complicate the schedule.

**Safeguards:**

- Admin cannot delete their own account
- Cannot delete the last remaining admin

**Frontend:** Confirmation dialog warns that bookings will be removed; success toast shows count.

Implementation: `backend/src/modules/users/users.service.ts`

---

### 6. API requirements

| Requirement | Endpoint | Access |
| ----------- | -------- | ------ |
| User management (admin) | `GET/POST/DELETE /api/v1/users`, `PATCH .../role` | Admin |
| Booking creation | `POST /api/v1/bookings` | Authenticated |
| Booking deletion | `DELETE /api/v1/bookings/:id` | Own (User) or any (Owner/Admin) |
| Listing bookings | `GET /api/v1/bookings` | Authenticated |
| Listing users | `GET /api/v1/auth/users` (login picker), `GET /api/v1/users` (admin) | Public / Admin |
| Summary / aggregation | `GET /api/v1/summary` | Owner, Admin |

**Response format:**

```json
{ "success": true, "data": { ... } }
```

```json
{ "success": false, "error": { "code": "...", "message": "...", "details": { ... } } }
```

All permission checks run on the server — never trust the client role.

---

### 7. Frontend requirements

| Requirement | Implementation |
| ----------- | -------------- |
| Select / log in as a user | Login page with account picker |
| Display role clearly | Role badge in header and relevant screens |
| Booking creation | Bookings page — date + 30-minute slot picker |
| Viewing bookings | Schedule list on Bookings page |
| Deleting bookings (by role) | Delete button shown only when permitted |
| User management (admin only) | Users page; route gated by role |
| Validation & permission errors | Inline validation, toasts, error alerts, access-denied page |
| Usable interface | Modern reservation-style UI (exceeds “not visually polished” minimum) |
| Communicates with backend API | Axios client with `VITE_API_BASE_URL` |

**Privacy extension:** Regular users see date/time/status on the booking list but not the creator’s name. Owner/Admin can see who created each booking.

---

### 8. Submission & deployment

| Requirement | Status |
| ----------- | ------ |
| Deploy to free hosting | Documented for Render (API + static frontend) + MongoDB Atlas |
| Access instructions | See [README.md](../README.md) — Deployment section |

**Suggested live stack:**

- **Database:** MongoDB Atlas (free tier)
- **API:** Render Web Service
- **Frontend:** Render Static Site (or Vercel/Netlify)

Environment variables: `MONGODB_URI`, `CORS_ORIGIN`, `VITE_API_BASE_URL`.

---

## Architecture overview

```
┌─────────────────┐         X-User-Id          ┌──────────────────────────┐
│  React (Vite)   │ ─────────────────────────► │  Express API (/api/v1)   │
│  Feature UI     │ ◄──── JSON envelopes ───── │  Modules + shared auth   │
└─────────────────┘                            └────────────┬─────────────┘
                                                              │
                                                              ▼
                                                     ┌────────────────┐
                                                     │    MongoDB     │
                                                     │ users/bookings │
                                                     └────────────────┘
```

**Backend modules:** `auth`, `users`, `bookings`, `summary`

**Frontend features:** `auth`, `dashboard`, `bookings`, `users`, `summary`

**Shared concerns:** permissions, overlap logic, booking duration rules, API error handling

---

## Key design decisions

| Decision | Choice | Why |
| -------- | ------ | --- |
| Single room | No `roomId` entity | Matches assignment scope |
| Interval model | Half-open `[start, end)` | Allows back-to-back bookings cleanly |
| Time storage | UTC ISO in MongoDB | Consistent comparisons; timezone in API input required |
| Auth | Header-based identity | Simple for take-home; role always from DB |
| User delete | Cascade delete bookings | No orphaned reservations on shared calendar |
| Permissions | Backend-only enforcement | UI is convenience, not security |
| Overlap races | Insert + re-check | Reduces double-booking on concurrent creates |

---

## Demo walkthrough (suggested)

1. **Login** as Uma User → create a booking for a free slot  
2. **Switch** to Olivia Owner → view summary, delete any booking  
3. **Switch** to Ada Admin → create a user, change a role  
4. **Show** overlap rejection — try to book an occupied slot  
5. **Show** back-to-back — book `[11:00, 11:30)` then `[11:30, 12:00)` — both succeed  
6. **Admin delete user** — confirm bookings cascade (toast shows count)

---

## Related documentation

| Document | Purpose |
| -------- | ------- |
| [`projet_description/PROJECT_DESCRIPTION.md`](../projet_description/PROJECT_DESCRIPTION.md) | Original assignment brief |
| [`docs/API.md`](./API.md) | HTTP API reference (endpoints, payloads, errors) |
| [`REQUIREMENTS_CHECKLIST.md`](./REQUIREMENTS_CHECKLIST.md) | Requirement-by-requirement status |
| [`PERMISSIONS.md`](./PERMISSIONS.md) | Permission matrix and middleware |
| [`BOOKING_OVERLAP.md`](./BOOKING_OVERLAP.md) | Overlap algorithm and time rules |
| [`README.md`](../README.md) | Setup, API reference, deployment |
| [`ARCHITECTURE.md`](../ARCHITECTURE.md) | Deeper technical architecture |

---

## Summary statement

Our Meeting Room Booking System implements the full assignment specification: a Node.js API and React frontend for one meeting room with Admin, Owner, and User roles; correct booking overlap handling including back-to-back slots; server-enforced permissions; admin user management with a defined cascade-delete policy; and owner/admin reporting. The frontend provides a clear, role-aware reservation experience while the backend remains the authoritative layer for all business rules.
