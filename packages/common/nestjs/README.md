# @workspace/nestjs

Cross-project NestJS server infrastructure. Keep application domain rules, generated database clients, feature DTOs, and route-specific business logic in the consuming app.

## Exports

- `@workspace/nestjs/auth` — configurable global JWT support module; consumers provide JWT options and optional allowed role values
- `@workspace/nestjs/decorators` — `CurrentUser`, `Public`, `Roles`, `SkipEnvelope`
- `@workspace/nestjs/filters` — standard HTTP exception envelope filter
- `@workspace/nestjs/guards` — JWT authentication and metadata-driven role guards
- `@workspace/nestjs/http` — `ApiRoute`, DTO-shaped `ValidationException`, and shared API application pipeline configuration
- `@workspace/nestjs/interceptors` — success response envelope
- `@workspace/nestjs/media` — reusable local image-storage service and upload primitives
- `@workspace/nestjs/openapi` — deterministic operation IDs and document creation
- `@workspace/nestjs/pipes` — strict DTO validation pipe
- `@workspace/nestjs/prisma` — schema-agnostic Prisma lifecycle module, safe Prisma error filter factory, and decimal helpers
- `@workspace/nestjs/prisma/testing` — typed resettable Prisma deep-mock factory
- `@workspace/nestjs/security` — password hashing and verification
- `@workspace/nestjs/types` — generic authenticated principal
- `@workspace/nestjs/utils` — validation-tree, CSV, date, and slug helpers

## Boundary

This package must not import from `apps/*`, generated Prisma models, onboarding/auth feature DTOs, or other product-domain modules. Prisma lifecycle/error infrastructure is generic; the consuming app supplies its generated `PrismaClient` token and datasource-specific factory.

## Runtime build

The package exposes source TypeScript for type resolution and compiled `dist` JavaScript for Node runtime. The consuming server builds `@workspace/nestjs` before dev/test/OpenAPI execution; production workspace builds also build dependency packages first.
