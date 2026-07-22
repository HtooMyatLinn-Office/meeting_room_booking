# Architecture

This document explains **every structural decision** for the Meeting Room Booking System scaffold. No business logic is implemented yet; this is the blueprint.

---

## 1. Problem framing

From the assignment brief:

- Single meeting room bookings with **non-overlapping** time ranges
- Three roles: **admin**, **owner**, **user** with distinct permissions
- Backend must enforce all permission checks
- Frontend must allow selecting a user, show role clearly, and surface validation/permission errors
- Auth does **not** need to be production-grade, but role distinction must be clear

The structure is sized for a **3-day take-home**: clear boundaries, easy to extend, no over-engineering (no microservices, no CQRS, no DDD ceremony).

---

## 2. Monorepo with npm workspaces

**Decision:** One repository with `backend/` and `frontend/` as npm workspaces.

**Why:**

- Single clone for reviewers; shared Prettier/ESLint versions at the root
- Independent deploy targets later (API → Render/Railway, SPA → Vercel) without splitting repos early
- Shared scripts (`lint`, `format`, `typecheck`) from the root

**Why not a single Express app serving React static files?**

- Spec requires a clear HTTP API and a separate frontend that consumes it
- Separate apps force a real API contract (DTOs, CORS, versioned routes)
- Matches production deployment patterns for this stack

---

## 3. Backend architecture

### 3.1 Hybrid: feature modules + Clean Architecture layers

**Decision:** Organize by **feature** (`modules/auth`, `modules/users`, `modules/bookings`, `modules/summary`), and within each feature use a consistent **layering**:

```
routes → controller → service → repository → model
         ↑ DTOs + Zod validation at the HTTP boundary
```

**Why feature-first (not layer-first folders like `/controllers`, `/services` globally)?**

- Related code stays together; booking overlap logic does not scatter across the tree
- Scales cleanly when adding endpoints without hunting across global folders
- Matches “feature-based folder structure” requirement

**Why layers inside each feature?**

| Layer | Responsibility | SOLID alignment |
| ----- | -------------- | --------------- |
| **routes** | Wire HTTP paths + middleware | Thin composition root |
| **controller** | Parse HTTP → call service → map response | Single Responsibility (SRP) |
| **service** | Business rules (overlap, permissions policy) | Open/Closed for rule changes |
| **repository** | Persistence queries | Dependency Inversion — services depend on abstractions, not Mongoose details |
| **model** | Mongoose schema | Infrastructure concern isolated |
| **dto** | API request/response shapes | Interface Segregation — clients don’t see DB documents |
| **validation** | Zod schemas | Fail fast at the boundary |
| **types** | Domain shapes used by services | Strong typing without leaking ORM types |

**Why not full hexagonal ports/adapters with interfaces for everything?**

- Overkill for a 3-day take-home with one database
- Repository class + clear import direction gives most of the benefit without interface explosion

### 3.2 Shared kernel (`shared/`)

Cross-cutting concerns that must not duplicate per feature:

- `errors/` — `AppError` + stable error codes for consistent JSON errors
- `middleware/` — auth, role guards, validation, error/404 handlers
- `types/` — roles, Express augmentation, API envelopes
- `utils/` — `asyncHandler`, time helpers
- `constants/` — header names, shared defaults

**Decision:** Permission middleware lives in `shared/`, not inside each module.

**Why:** DRY + one place to audit “all permission checks are server-side.”

### 3.3 Config isolation (`config/`)

**Decision:** `env.ts` (typed env via Zod) and `database.ts` (Mongoose connection) are separate from modules.

**Why:** Application code never reads `process.env` ad hoc; connection lifecycle is testable and swappable.

### 3.4 App vs server split

**Decision:**

- `app.ts` — Express app factory (middleware + routes)
- `server.ts` — process entry (load env, connect DB, listen)

**Why:** Enables importing `app` in tests without binding a port; standard production pattern.

### 3.5 API versioning and route aggregation

**Decision:** Mount features under `/api/v1` via `routes/index.ts`.

**Planned route groups (to implement later):**

| Area | Example paths | Primary roles |
| ---- | ------------- | ------------- |
| Auth | `GET /api/v1/auth/users`, `GET /api/v1/auth/me` | all |
| Users | `GET/POST /api/v1/users`, `PATCH /api/v1/users/:id/role`, `DELETE /api/v1/users/:id` | admin |
| Bookings | `GET/POST /api/v1/bookings`, `DELETE /api/v1/bookings/:id` | all (delete rules vary) |
| Summary | `GET /api/v1/summary/usage` | owner, admin |

**Why version prefix:** Cheap insurance if the contract evolves during review feedback.

### 3.6 Module boundaries mapped to the domain

| Module | Why it exists |
| ------ | ------------- |
| **auth** | “Select / login as user” is a distinct use-case from admin user CRUD |
| **users** | Admin management (create, delete, change role, list) |
| **bookings** | Core booking CRUD + overlap rules |
| **summary** | Aggregation for owner/admin — separated so bookings service stays focused (SRP) |

### 3.7 Authentication approach (take-home)

**Decision (to implement later):** Client sends `X-User-Id` header; middleware loads user + role from MongoDB and attaches to `req`.

**Why:** Spec allows non-production auth but requires clear role distinction. Header-based identity is explicit, easy to demo in the UI (“select user”), and keeps JWT/session complexity out of scope.

**Security note:** Documented as intentional for the assignment; not suitable for real production.

### 3.8 Time handling assumptions (documented for later implementation)

These will be enforced in `shared/utils/time.ts` and booking validation:

1. Store all timestamps in MongoDB as **UTC `Date`**
2. API accepts/returns **ISO-8601** strings
3. `startTime` must be strictly before `endTime`
4. **Back-to-back bookings are allowed**: ranges `[A,B)` and `[B,C)` do not overlap (half-open interval semantics)
5. Overlap = any intersection of open interiors / closed ranges as defined by the service (identical, partial, nested)

### 3.9 Error handling strategy

**Decision:** Throw typed `AppError` from services; single `errorHandler` maps to:

```json
{ "success": false, "error": { "code": "BOOKING_OVERLAP", "message": "..." } }
```

**Why:** Clear client-facing errors (validation + permission) as required by the frontend spec; stable `code` for UI branching without string matching.

### 3.10 Validation strategy

**Decision:** Zod at the route boundary via `validateRequest` middleware; services assume already-validated inputs (plus domain checks like overlap).

**Why:** Fail fast, typed parsing, reusable schemas co-located with each feature.

### 3.11 DTOs

**Decision:** Separate DTO files from Mongoose models.

**Why:**

- Hide `_id` / `__v` / internal fields
- Allow API rename without schema churn
- Prevent accidental leakage of sensitive/internal fields later

### 3.12 User delete behavior (policy placeholder)

When implementing `users.service` delete:

**Planned policy:** Cascade-delete that user’s bookings (single room; orphaned bookings have little value and complicate overlap).

Documented here so the behavior is intentional, not accidental.

---

## 4. Frontend architecture

### 4.1 Feature-based structure

```
src/
  app/                 # shell: App, router, providers
  features/
    auth/
    bookings/
    users/
    summary/
  shared/              # api client, layout, hooks, types
  styles/
```

**Why:** Mirrors backend modules → easy mental model for reviewers; features own their pages, components, and API calls.

### 4.2 Feature internal layout

Each feature typically contains:

- `pages/` — route-level screens
- `components/` — feature-specific UI
- `api/` — thin functions calling `shared/api/httpClient`
- `types.ts` — feature DTOs
- `index.ts` — public exports

**Auth additionally has `context/`** for current user/role — cross-cutting within the SPA but owned by the auth feature.

### 4.3 Shared UI concerns

| Piece | Purpose |
| ----- | ------- |
| `Layout` | Nav + role visibility |
| `RoleBadge` | Role displayed clearly (spec requirement) |
| `ErrorAlert` | Validation / permission errors |
| `ProtectedRoute` | Hide admin routes in UI (defense in depth; server still enforces) |
| `httpClient` | Base URL, `X-User-Id`, JSON error parsing |

### 4.4 Routing

**Decision:** `react-router-dom` with routes declared in `app/router.tsx`.

**Why:** Clear separation of auth gate, bookings, admin users, and summary pages without a state-machine router.

### 4.5 State management

**Decision:** React Context for current user only; local component state / simple fetch hooks for lists.

**Why:** Domain is small; Redux/Zustand would add ceremony without benefit for a take-home of this size.

### 4.6 Vite proxy

**Decision:** Dev proxy `/api` → `http://localhost:4000` plus `VITE_API_BASE_URL` for explicit API base.

**Why:** Avoids CORS friction in local dev while keeping production env-configurable.

### 4.7 Path alias `@/`

**Decision:** `@/*` → `src/*` in Vite + `tsconfig.app.json`.

**Why:** Clean imports across features without deep relative paths (`../../../`).

---

## 5. Tooling decisions

| Tool | Decision | Why |
| ---- | -------- | --- |
| **TypeScript strict** | `strict`, `noUncheckedIndexedAccess`, unused checks | Catch null/undefined and dead code early |
| **ESLint flat config** | `typescript-eslint` + Prettier disable conflicts | Modern ESLint 9 default; type-aware ready |
| **Prettier** | Root shared config | One style for both apps |
| **tsx** | Backend `dev` runner | Fast TS execution without a separate watch build |
| **NodeNext modules** | Backend `module`/`moduleResolution` | Aligns with Node ESM/CJS interop practices |
| **engines.node >= 20** | Declared in root package.json | LTS baseline for modern tooling |

---

## 6. Environment variables

### Backend (`backend/.env.example`)

| Variable | Purpose |
| -------- | ------- |
| `NODE_ENV` | runtime mode |
| `PORT` | HTTP listen port |
| `MONGODB_URI` | Mongoose connection string |
| `AUTH_HEADER_NAME` | Configurable identity header (default `X-User-Id`) |
| `CORS_ORIGIN` | Allowed frontend origin(s) |
| `LOG_LEVEL` | Morgan/log verbosity |

### Frontend (`frontend/.env.example`)

| Variable | Purpose |
| -------- | ------- |
| `VITE_API_BASE_URL` | API base for the HTTP client |

Secrets stay out of git (`.gitignore` ignores `.env`; examples are committed).

---

## 7. What is intentionally out of scope (for now)

- Business logic, schemas, and route handlers (stubs only)
- Tests (folder can be added when implementing)
- JWT / OAuth / password hashing
- Multi-room support
- Real-time updates / websockets
- Heavy UI design systems

---

## 8. Dependency flow (backend)

```
HTTP Request
    → shared middleware (auth, validate, roles)
    → module routes
    → module controller
    → module service          ← business rules live here
    → module repository
    → mongoose model
    → MongoDB

Errors bubble via asyncHandler → shared errorHandler → JSON response
```

## 9. Dependency flow (frontend)

```
Page (feature)
    → feature component
    → feature api/*
    → shared httpClient (+ X-User-Id from AuthContext)
    → Backend API
    → ErrorAlert on failure / list update on success
```

---

## 10. Next implementation order (suggested)

1. Config + DB + AppError + middleware shell
2. Users model/repo/service + seed users for all roles
3. Auth “select user” + `X-User-Id` middleware
4. Bookings with overlap rules
5. Summary aggregations
6. Frontend auth selector → bookings → admin/users → summary
7. Deploy API + SPA + README access instructions
