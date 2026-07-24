# API Folder Organization

**HTTP API reference (endpoints, request/response shapes):** [`API.md`](./API.md)

```
backend/
├── package.json
├── tsconfig.json
├── tsconfig.build.json
├── eslint.config.mjs
├── .env.example
└── src/
    ├── server.ts                 # Process entry: env → DB → listen
    ├── app.ts                    # Express app factory
    ├── config/
    │   ├── env.ts                # Typed environment (Zod)
    │   ├── database.ts           # Mongoose connection
    │   └── index.ts
    ├── routes/
    │   └── index.ts              # Mounts /api/v1/* feature routers
    ├── shared/                   # Cross-cutting kernel
    │   ├── constants/
    │   ├── errors/
    │   │   ├── AppError.ts
    │   │   ├── errorCodes.ts
    │   │   └── index.ts
    │   ├── middleware/
    │   │   ├── authMiddleware.ts
    │   │   ├── requireRole.ts
    │   │   ├── validateRequest.ts
    │   │   ├── errorHandler.ts
    │   │   ├── notFoundHandler.ts
    │   │   └── index.ts
    │   ├── types/
    │   │   ├── api.ts
    │   │   ├── roles.ts
    │   │   ├── express.d.ts
    │   │   └── index.ts
    │   └── utils/
    │       ├── asyncHandler.ts
    │       ├── time.ts
    │       └── index.ts
    └── modules/                  # Feature modules
        ├── auth/
        │   ├── auth.routes.ts
        │   ├── auth.controller.ts
        │   ├── auth.service.ts
        │   ├── auth.dto.ts
        │   ├── auth.validation.ts
        │   └── index.ts
        ├── users/
        │   ├── users.routes.ts
        │   ├── users.controller.ts
        │   ├── users.service.ts
        │   ├── users.repository.ts
        │   ├── users.model.ts
        │   ├── users.types.ts
        │   ├── users.dto.ts
        │   ├── users.validation.ts
        │   └── index.ts
        ├── bookings/
        │   ├── bookings.routes.ts
        │   ├── bookings.controller.ts
        │   ├── bookings.service.ts
        │   ├── bookings.repository.ts
        │   ├── bookings.model.ts
        │   ├── bookings.types.ts
        │   ├── bookings.dto.ts
        │   ├── bookings.validation.ts
        │   └── index.ts
        └── summary/
            ├── summary.routes.ts
            ├── summary.controller.ts
            ├── summary.service.ts
            ├── summary.repository.ts
            ├── summary.dto.ts
            ├── summary.validation.ts
            └── index.ts
```

## Per-file role (reminder)

| Suffix | Role |
| ------ | ---- |
| `*.routes.ts` | Express Router + middleware wiring |
| `*.controller.ts` | HTTP adapter |
| `*.service.ts` | Use-cases / business rules |
| `*.repository.ts` | Data access |
| `*.model.ts` | Mongoose schema |
| `*.dto.ts` | API contracts |
| `*.validation.ts` | Zod schemas |
| `*.types.ts` | Domain TypeScript types |
| `index.ts` | Public barrel for the module |
