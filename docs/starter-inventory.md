# Starter Infrastructure Inventory

This inventory prevents useful reusable infrastructure from being removed during future cleanup.

## Shared server package (`@workspace/nestjs`)

- decorators: `api-route`, `current-user`, `public`, `roles`, `skip-envelope`
- guards: JWT auth + roles
- optional JWT support module
- shared API response + pagination DTOs
- HTTP exception filter + schema-agnostic Prisma exception mapping
- response-envelope interceptor
- request logger middleware
- deterministic Swagger operation IDs
- generic authenticated-user type
- helpers: crypto/password/OTP/token, CSV, date, enum, pagination, entity assertions
- shared Prisma lifecycle module + typed Prisma mock factory; app owns only generated client/schema/datasource factory

## Server tooling

- OpenAPI generation script
- DB connectivity script
- neutral Prisma seed entry point
- Vitest unit/e2e setup
- Bruno health-check collection

## API client tooling

- Orval React Query generation
- shared fetcher + typed `ApiError`
- optional bearer-token getter
- OpenAPI transformer
- generated example builder
- optional response-envelope type rewriter
- automatic module barrel/post-generation formatting + typecheck
- generate script that can temporarily start the local API docs server

## Web/common UI

- shared configurable QueryProvider
- shared ThemeProvider
- `Container`
- page-header view/store/setter
- `DashboardShell`
- `DashboardTabs`
- `getDefinedQueryData` helper
- `BoxTableHeader` / `BoxTableRow` adapters
- full shared UI primitive/package layer, including generic API-error and persisted-session helpers
- updated `Box` single/multi-query state primitive
- `cvaCreate` reusable variant-component factory

## Explicit exclusions
