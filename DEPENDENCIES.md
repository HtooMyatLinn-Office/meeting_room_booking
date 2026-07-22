# Dependency List

All packages are declared now so the scaffold installs cleanly. Business logic is not implemented yet.

---

## Root workspace

| Package | Version (range) | Role |
| ------- | --------------- | ---- |
| `typescript` | ^5.7 | Shared language toolchain |
| `eslint` | ^9.18 | Linting (flat config) |
| `@eslint/js` | ^9.18 | ESLint recommended base |
| `typescript-eslint` | ^8.21 | TypeScript-aware lint rules |
| `eslint-config-prettier` | ^10.0 | Disable ESLint rules that conflict with Prettier |
| `prettier` | ^3.4 | Consistent formatting across monorepo |

**Decision:** Keep ESLint/Prettier at the root so both apps share one style without duplicating plugin versions.

---

## Backend (`backend/`)

### Runtime

| Package | Why we chose it |
| ------- | --------------- |
| `express` | Required Node HTTP API framework; mature, ubiquitous in take-homes |
| `mongoose` | Official ODM for MongoDB; schemas, validation hooks, aggregations for summary |
| `zod` | Runtime validation + TypeScript inference for DTOs/env; pairs with `validateRequest` |
| `dotenv` | Load `.env` in development without custom loaders |
| `cors` | Allow the Vite SPA origin to call the API |
| `helmet` | Sensible HTTP security headers with near-zero cost |
| `morgan` | Request logging for debugging during development/demo |
| `http-status-codes` | Named status constants instead of magic numbers |

### Dev

| Package | Why we chose it |
| ------- | --------------- |
| `tsx` | Run/watch TypeScript directly (`tsx watch`) without a pre-build step |
| `@types/node` | Node typings |
| `@types/express` | Express typings |
| `@types/cors` | CORS typings |
| `@types/morgan` | Morgan typings |
| `typescript` | Compile with `tsc` for production `dist/` |

### Explicitly not included (yet)

| Package | Why deferred |
| ------- | ------------ |
| `jsonwebtoken` / `passport` | Spec allows non-production auth; header-based identity is enough |
| `bcrypt` | No passwords in the planned take-home auth model |
| `express-rate-limit` | Nice-to-have; not required for assignment scope |
| `jest` / `vitest` | Add when implementing tests |
| `winston` / `pino` | Morgan is sufficient for this size; can upgrade later |

---

## Frontend (`frontend/`)

### Runtime

| Package | Why we chose it |
| ------- | --------------- |
| `react` / `react-dom` | Required UI library |
| `react-router-dom` | Client routing for login, bookings, users, summary pages |

### Dev / build

| Package | Why we chose it |
| ------- | --------------- |
| `vite` | Fast React tooling; assignment-standard with Vite |
| `@vitejs/plugin-react` | React Fast Refresh + JSX transform |
| `typescript` | Project references (`tsc -b`) before production build |
| `@types/react` / `@types/react-dom` | React typings |

### Explicitly not included (yet)

| Package | Why deferred |
| ------- | ------------ |
| `axios` | Native `fetch` via a small `httpClient` is enough; fewer deps |
| `@tanstack/react-query` | Valuable later; local state + fetch is enough for v1 |
| `zustand` / `redux` | Context covers current-user only |
| CSS frameworks (MUI, Tailwind, etc.) | Spec says layout need not be polished; keep UI simple |
| Form libs (`react-hook-form`, `formik`) | Small forms; can add if validation UX grows |

---

## Database

| Technology | Why |
| ---------- | --- |
| **MongoDB** | Required by the project stack choice |
| **Mongoose** | Typed schemas, indexes for overlap queries, aggregations for owner/admin summary |

**Planned indexes (when implementing):** compound index on booking `startTime` / `endTime` to support overlap queries efficiently.

---

## Install

From the repository root:

```bash
npm install
```

This installs root tooling and both workspaces via npm workspaces.
