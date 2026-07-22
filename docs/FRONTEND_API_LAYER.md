# Frontend ↔ Backend connection

## Layers

```
Components (UI only)
    ↓
Feature hooks (useBookings, useUsers, useSummary, useLoginActions)
    ↓
API services (authApi, bookingsApi, usersApi, summaryApi)
    ↓
axiosClient (base URL, X-User-Id, error normalization)
    ↓
Backend /api/v1
```

## Axios

- Instance: `frontend/src/shared/api/axiosClient.ts`
- Attaches `X-User-Id` from `localStorage` on every request (unless `X-Skip-Auth`)
- Maps backend `{ success: false, error }` to `ApiClientError`

## Notifications

- `NotificationProvider` + `ToastStack`
- Feature hooks call `notifySuccess` / `notifyError`
- Inline `ErrorAlert` still used for form/page load errors

## Business logic placement

| Concern | Where |
| ------- | ----- |
| HTTP | `features/*/api` |
| Load + mutate + toast | `features/*/hooks` |
| Session | `AuthContext` + `session.ts` |
| Render / local submitting UI | components |
