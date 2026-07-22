# React Folder Organization

```
frontend/
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── eslint.config.mjs
├── index.html
├── .env.example
└── src/
    ├── main.tsx                      # DOM bootstrap
    ├── vite-env.d.ts                 # Vite + env typings
    ├── styles/
    │   └── global.css
    ├── app/                          # Application shell
    │   ├── App.tsx
    │   ├── router.tsx
    │   └── providers.tsx
    ├── features/                     # Feature modules (mirror backend)
    │   ├── auth/
    │   │   ├── pages/LoginPage.tsx
    │   │   ├── components/UserSelector.tsx
    │   │   ├── context/AuthContext.tsx
    │   │   ├── api/authApi.ts
    │   │   ├── types.ts
    │   │   └── index.ts
    │   ├── bookings/
    │   │   ├── pages/BookingsPage.tsx
    │   │   ├── components/
    │   │   │   ├── BookingForm.tsx
    │   │   │   └── BookingList.tsx
    │   │   ├── api/bookingsApi.ts
    │   │   ├── types.ts
    │   │   └── index.ts
    │   ├── users/                    # Admin-only UI
    │   │   ├── pages/UsersPage.tsx
    │   │   ├── components/
    │   │   │   ├── UserForm.tsx
    │   │   │   └── UserList.tsx
    │   │   ├── api/usersApi.ts
    │   │   ├── types.ts
    │   │   └── index.ts
    │   └── summary/                  # Owner/Admin usage views
    │       ├── pages/SummaryPage.tsx
    │       ├── components/UsageSummary.tsx
    │       ├── api/summaryApi.ts
    │       ├── types.ts
    │       └── index.ts
    └── shared/                       # Reusable across features
        ├── api/
        │   ├── httpClient.ts
        │   └── errors.ts
        ├── components/
        │   ├── Layout.tsx
        │   ├── RoleBadge.tsx
        │   ├── ErrorAlert.tsx
        │   └── ProtectedRoute.tsx
        ├── hooks/
        │   └── index.ts
        ├── types/
        │   └── index.ts
        └── utils/
            └── index.ts
```

## Import rules (conventions)

1. Features may import from `shared/` and `app/` providers/context as needed.
2. Features should **not** import from other features’ internals — go through that feature’s `index.ts` if cross-use is required.
3. API calls always go through `features/*/api` → `shared/api/httpClient` (never raw `fetch` in components).
4. Role display and error surfacing use shared components so UX stays consistent.
