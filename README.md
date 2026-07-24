# Meeting Room Booking System

A full-stack web application for managing reservations of a **single meeting room**, with role-based access for **Admin**, **Owner**, and **User**.

Built as a production-minded take-home: Clean Architecture on the API, feature-based React UI, MongoDB persistence, and server-enforced permissions.

**Assignment brief:** [`projet_description/PROJECT_DESCRIPTION.md`](./projet_description/PROJECT_DESCRIPTION.md) · **Project explanation:** [`docs/PROJECT_EXPLANATION.md`](./docs/PROJECT_EXPLANATION.md) · **API reference:** [`docs/API.md`](./docs/API.md) · **Requirements checklist:** [`docs/REQUIREMENTS_CHECKLIST.md`](./docs/REQUIREMENTS_CHECKLIST.md)

---

## Project overview

| Concern | Choice |
| ------- | ------ |
| Backend | Node.js, Express, TypeScript |
| Frontend | React, TypeScript, Vite, Axios |
| Database | MongoDB + Mongoose |
| Auth | No password / no JWT — client sends `X-User-Id`; role is loaded from the database |
| Monorepo | npm workspaces (`backend`, `frontend`) |

**What you can do**

- Select an account and work as that role
- Create, list, and delete bookings (delete rules depend on role)
- Admin: create users, change roles, delete users (bookings cascade)
- Owner/Admin: view usage summary (totals, per-user counts, grouped bookings, latest booking)

---

## Architecture

```
┌─────────────────┐         X-User-Id          ┌──────────────────────────┐
│  React (Vite)   │ ─────────────────────────► │  Express API (/api/v1)   │
│  Context + hooks│ ◄──── JSON envelopes ───── │  modules + shared auth   │
└─────────────────┘                            └────────────┬─────────────┘
                                                            │
                                                            ▼
                                                   ┌────────────────┐
                                                   │    MongoDB     │
                                                   │ users/bookings │
                                                   └────────────────┘
```

### Backend

Feature modules (`auth`, `users`, `bookings`, `summary`) with consistent layering:

```
routes → controller → service → repository → model
         ↑ Zod validation + permission middleware
```

- Permissions live in `shared/auth` and are checked in **middleware and services** (never trust the UI).
- Overlap logic is a reusable service using **half-open UTC intervals** `[start, end)`.

### Frontend

```
Components (UI)
  → Feature hooks (loading, mutations, toasts)
  → API services
  → Axios client (base URL + X-User-Id)
```

Session state uses React Context (no Redux).

More detail: `ARCHITECTURE.md`, `docs/FRONTEND_API_LAYER.md`.

---

## Folder structure

```
meeting_project/
├── backend/
│   ├── src/
│   │   ├── app.ts / server.ts
│   │   ├── config/              # env, MongoDB
│   │   ├── routes/              # /api/v1 mount
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── bookings/
│   │   │   └── summary/
│   │   └── shared/
│   │       ├── auth/            # permissions, authorize
│   │       ├── middleware/
│   │       ├── services/        # overlap validation
│   │       ├── validation/
│   │       ├── errors/
│   │       └── utils/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/                 # providers, router
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── bookings/
│   │   │   ├── users/
│   │   │   ├── summary/
│   │   │   └── dashboard/
│   │   ├── shared/
│   │   │   ├── api/             # Axios client, session, errors
│   │   │   ├── auth/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── notifications/
│   │   └── styles/
│   ├── .env.example
│   └── package.json
├── docs/                        # checklists, auth, overlap, summary, etc.
├── ARCHITECTURE.md
├── DEPENDENCIES.md
└── package.json                 # workspaces root
```

---

## How to install

**Prerequisites**

- Node.js **≥ 20**
- MongoDB running locally (or a remote URI)

```bash
# from repository root
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
npm install
```

Edit `backend/.env` if your MongoDB URI differs from the default.

---

## How to run

```bash
# terminal 1 — API (http://localhost:4000)
npm run dev:backend

# terminal 2 — UI (http://localhost:5173)
npm run dev:frontend
```

Or from the root:

```bash
npm run build          # production builds
npm run typecheck      # TypeScript
npm run lint
npm run format
```

On first boot with an empty `users` collection, the API seeds:

| Name | Role |
| ---- | ---- |
| Ada Admin | admin |
| Olivia Owner | owner |
| Uma User | user |

Open http://localhost:5173 → select an account → continue.

---

## Environment variables

### Backend (`backend/.env`)

| Variable | Example | Description |
| -------- | ------- | ----------- |
| `NODE_ENV` | `development` | Runtime mode |
| `PORT` | `4000` | HTTP port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/meeting_room_booking` | MongoDB connection |
| `AUTH_HEADER_NAME` | `X-User-Id` | Identity header name |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed frontend origin(s), comma-separated |
| `LOG_LEVEL` | `dev` | Morgan log format |

### Frontend (`frontend/.env`)

| Variable | Example | Description |
| -------- | ------- | ----------- |
| `VITE_API_BASE_URL` | `/api/v1` | API base (use Vite proxy in dev, absolute URL in production) |

---

## API list

> **Full reference:** [`docs/API.md`](./docs/API.md) — endpoints, request/response shapes, error codes, curl examples.

Base path: **`/api/v1`**

Authenticated routes require header:

```http
X-User-Id: <24-char Mongo ObjectId>
```

Success envelope:

```json
{ "success": true, "data": { } }
```

Error envelope:

```json
{ "success": false, "error": { "code": "BOOKING_OVERLAP", "message": "...", "details": { } } }
```

### Auth

| Method | Path | Auth | Description |
| ------ | ---- | ---- | ----------- |
| `GET` | `/auth/users` | Public | List accounts for login picker |
| `POST` | `/auth/login` | Public | Body `{ "userId" }` → current user |
| `GET` | `/auth/me` | `X-User-Id` | Current user (role from DB) |

### Users (admin)

| Method | Path | Description |
| ------ | ---- | ----------- |
| `GET` | `/users` | List all users |
| `POST` | `/users` | Create user `{ name, role }` |
| `DELETE` | `/users/:id` | Delete user (**cascade-deletes their bookings**) |
| `PATCH` | `/users/:id/role` | Body `{ "role" }` |

### Bookings (authenticated)

| Method | Path | Description |
| ------ | ---- | ----------- |
| `GET` | `/bookings` | List all bookings |
| `POST` | `/bookings` | Create `{ startTime, endTime }` (ISO-8601 **with timezone**, e.g. `...Z`) |
| `DELETE` | `/bookings/:id` | Delete (own only for `user`; any for owner/admin) |

### Summary (owner / admin)

| Method | Path | Description |
| ------ | ---- | ----------- |
| `GET` | `/summary` | Totals, bookings per user, grouped bookings, latest booking |

Also: `GET /health` → service health (no auth).

---

## Permission table

Permissions are enforced on the **server**. The UI may hide links; it never grants access.

| Capability | User | Owner | Admin |
| ---------- | ---- | ----- | ----- |
| Create booking | ✓ | ✓ | ✓ |
| View all bookings | ✓ | ✓ | ✓ |
| Delete own booking | ✓ | ✓ | ✓ |
| Delete any booking | | ✓ | ✓ |
| Usage summary / grouped report | | ✓ | ✓ |
| Create / list / delete users | | | ✓ |
| Change user roles | | | ✓ |

Machine permission codes: see `docs/PERMISSIONS.md`.

---

## Booking rules

1. **`startTime` must be before `endTime`.**
2. **Bookings must not overlap** (identical, partial, or one range inside another).
3. **Back-to-back is allowed** — intervals are half-open `[start, end)` in UTC.  
   Example: `[10:00, 11:00)` and `[11:00, 12:00)` do **not** conflict.
4. Times are stored and compared as **UTC**. API input must include a timezone (`Z` or offset).
5. Invalid operations return clear JSON errors (`VALIDATION_ERROR`, `BOOKING_OVERLAP`, `FORBIDDEN`, etc.).

Overlap algorithm details: `docs/BOOKING_OVERLAP.md`.

---

## Deployment

### Render (recommended for this repo)

The repo includes `.npmrc` (installs devDependencies on Render), `.node-version` (Node 20), and optional `render.yaml`.

**1. MongoDB Atlas** — create a free cluster and copy `MONGODB_URI`.

**2. Backend Web Service**

| Setting | Value |
| ------- | ----- |
| Root Directory | *(empty — repo root)* |
| Build Command | `npm install && npm run build -w backend` |
| Start Command | `npm run start -w backend` |
| Health Check Path | `/health` |

Environment variables:

| Key | Example |
| --- | ------- |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | `mongodb+srv://...` |
| `CORS_ORIGIN` | `https://your-frontend.onrender.com` |

**3. Frontend Static Site**

| Setting | Value |
| ------- | ----- |
| Build Command | `npm install && npm run build -w frontend` |
| Publish Directory | `frontend/dist` |

| Key | Example |
| --- | ------- |
| `VITE_API_BASE_URL` | `https://your-api.onrender.com/api/v1` |

**Important:** Do **not** use `npm run build` on the backend service — that builds both workspaces. Use `-w backend` or `-w frontend` per service.

**If build fails with missing `vite`, `@types/node`, or `typescript`:** push the latest code (includes `.npmrc`) and redeploy. Render skips devDependencies by default when `NODE_ENV=production`; `.npmrc` sets `production=false` so compile tools are installed.

Suggested free hosting split:

| App | Examples | Notes |
| --- | -------- | ----- |
| API | Render, Railway | Set `MONGODB_URI`, `CORS_ORIGIN`, `NODE_ENV=production` |
| Database | MongoDB Atlas | Free tier URI into `MONGODB_URI` |
| Frontend | Render Static, Vercel, Netlify | Set `VITE_API_BASE_URL` to the public API URL |

**Build**

```bash
npm run build -w backend
npm run build -w frontend
```

**API start (production)**

```bash
npm run start -w backend
```

Ensure CORS allows your SPA origin, and that the SPA sends `X-User-Id` on authenticated calls (already handled by the Axios client when a user is selected).

---

## Assumptions made

1. **Auth is take-home grade** — knowing a valid user id is enough to act as that user. Not suitable for production as-is.
2. **One meeting room** — no room entity; all bookings compete for the same calendar.
3. **Half-open intervals** — back-to-back bookings are intentionally allowed.
4. **UTC everywhere** — API accepts ISO-8601 with explicit timezone; responses use ISO UTC strings.
5. **Deleting a user deletes their bookings** — avoids orphaned reservations on the shared room.
6. **Last admin cannot be deleted or demoted** — protects the system from locking out administration.
7. **Public `GET /auth/users`** — needed so the login picker works before an identity header exists. Admin `GET /users` remains permission-gated.
8. **Demo users are seeded** when the users collection is empty.

---

## Future improvements

- Production auth (passwords / OAuth / JWT or signed sessions)
- Automated tests (overlap unit tests + RBAC integration tests)
- Stronger concurrency control (replica-set transactions or a booking lock)
- Multi-room support and calendars
- Pagination / filters on bookings and users
- Audit log for deletes and role changes
- Email or webhook notifications for bookings
- CI pipeline (lint, typecheck, test, deploy)

---

## License

Private take-home assignment — not licensed for redistribution unless otherwise agreed.
