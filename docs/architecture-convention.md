# Architecture Design Convention — Concise

> Generic full-stack monorepo architecture. Domain-specific modules are intentionally absent from the starter.

## 1. Monorepo Boundaries

```text
apps/
  web/        Next.js application and product UI
  server/     NestJS HTTP API and business use cases
packages/
  common/
    react/    reusable React UI, hooks, and client utilities
    nestjs/   reusable NestJS/server infrastructure
  api/        generated/typed HTTP contract consumer
  eslint-config/
  typescript-config/
```

`apps/*` own runtime application behavior. `packages/*` contain cross-application infrastructure. Do not move business/domain rules into shared packages merely to make them look reusable.

## 2. Dependency Direction

```text
web route/component ─→ web feature ─→ @workspace/api
web ───────────────────────────→ @workspace/react
server app ────────────────────→ @workspace/nestjs
@workspace/api ← OpenAPI contract ← server app
server app ────────────────────→ generated Prisma client/database
@workspace/nestjs ─────────────→ schema-agnostic Prisma lifecycle + transport infrastructure
```

The web app must not import server implementation code. The server must not depend on frontend code. Generated API artifacts are derived from the server contract, never the other way around.

## 3. Contract-First Boundary

Backend DTOs + route metadata are the source of truth for external HTTP behavior. Generate OpenAPI, then generate the frontend API client. Never maintain parallel handwritten frontend request/response schemas for the same endpoints.

## 4. Feature Vertical Slice

A real feature usually spans:

```text
DB model/migration (if needed)
→ server feature module/controller/service/DTO/tests
→ OpenAPI
→ generated @workspace/api module/hooks/types
→ web route + feature components/hooks
```

Add only layers needed by the use case. Presenter/mapper/policy/repository/event layers are optional, not mandatory ceremony.

## 5. Backend Request Pipeline

```text
request
→ middleware
→ rate-limit guard
→ auth guard
→ authorization guard
→ validation pipe
→ controller
→ service/use case
→ Prisma/external integration
→ response interceptor
→ response
```

Exceptions flow through centralized filters. Cross-cutting infrastructure must stay cross-cutting; business decisions belong in services/policies.

## 6. Frontend Data Pipeline

```text
route/component
→ feature controller/hook
→ feature API boundary
→ generated TanStack Query hook/function
→ shared fetcher
→ API
→ normalized response/error
→ query cache
→ Box/loading-empty-error-data rendering
```

TanStack Query owns server-state lifecycle. The UI never becomes the authorization source of truth.

## 7. UI Architecture

`packages/common/react` owns primitives, tokens, CVA-based reusable elements, and generic query rendering helpers such as `Box`. `apps/web/components` owns app composition pieces such as Container, page header, dashboard shell/tabs, providers, and table adapters. Feature UI remains route/feature scoped.

## 8. Configuration Boundary

Environment-specific URLs, secrets, ports, origins, provider keys, and deployment values come from environment/config. Generic packages may provide defaults suitable for local development only. Never embed a real project identifier, tenant ID, customer ID, or production endpoint in starter infrastructure.

## 9. Authentication Boundary

Authentication infrastructure (JWT verification, `@Public`, `@CurrentUser`, roles metadata) can be generic. Login flows, session persistence, account models, OAuth providers, refresh policies, and authorization rules are project/domain decisions and should be added only when required.

## 10. Persistence Boundary

The shared NestJS package owns schema-agnostic Prisma lifecycle, safe error mapping, and testing helpers. The app owns its generated Prisma client, schema, migrations, datasource factory, and all domain models.

## 11. Error and Response Boundary

Use one predictable HTTP success/error shape. Interceptors wrap successful responses; filters normalize exceptions. The shared client fetcher converts failed HTTP responses into one typed client error model and unwraps successful data consistently.

## 12. Generated-Code Boundary

Generated files may be regenerated at any time and must not be manually edited for feature logic. Custom behavior belongs in generator config/transformers/post-generation scripts or handwritten wrappers outside generated outputs.

## 13. Testing Boundary

- server unit tests: use cases/business rules with mocks;
- server e2e: real HTTP boundary and global pipeline;
- DB utility tests: isolated connectivity/integration only;
- frontend: component/feature behavior appropriate to the project;
- generated client: validate by generation + TypeScript compilation rather than hand-testing generated implementation details.

## 14. Starter Principle

The starter is **infrastructure-complete but domain-empty**. Keep frequently reused decorators, guards, filters, interceptors, providers, scripts, query/UI helpers, and shared primitives. Remove source-project routes, generated feature clients, domain constants, demo IDs, feature configs, domain seed records, and branding.
