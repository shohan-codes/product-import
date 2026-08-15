# Backend Code Writing Convention — Concise

> Generic baseline for **NestJS + TypeScript + Prisma + PostgreSQL + JWT + Swagger/OpenAPI**. Equivalent stacks should preserve the same responsibility boundaries. The backend is the source of truth for API behavior, validation, authorization, and persisted business rules.

## 1. Goals

Backend code must provide predictable modules, a stable API contract, transport-boundary validation, centralized auth/authz, consistent success/error responses, thin controllers, business-focused services, dedicated persistence access, generation-quality OpenAPI, and observable behavior through logs/tests.

## 2. Recommended Backend Structure

```text
packages/common/nestjs/          # cross-project Nest infrastructure
├── src/auth/
├── src/decorators/
├── src/filters/
├── src/guards/
├── src/http/
├── src/interceptors/
├── src/media/
├── src/middleware/
├── src/openapi/
├── src/pipes/
├── src/prisma/
├── src/security/
├── src/types/
└── src/utils/

apps/server/
├── prisma/              # schema + migrations
├── scripts/             # OpenAPI, seed, DB helpers
├── src/
│   ├── auth/
│   ├── users/
│   ├── resources/       # feature modules
│   └── app.module.ts
└── test/
```

### Feature module shape

Default: `*.module.ts`, `*.controller.ts`, `*.service.ts`, `*.dto.ts`, tests. Add presenter/policy/repository/mapper/events only when genuinely needed; do not create layers just because an architecture diagram contains them.

## 3. Module Convention

Each feature owns its HTTP entry points and business services. Export providers only when another module needs them; avoid circular imports; reuse cross-project infrastructure from `@workspace/nestjs`; keep app/vendor adapters in dedicated local modules; do not dump all providers/controllers into root; root mainly composes modules/global infrastructure.

## 4. Controller Convention

Controllers translate HTTP to application calls: read params/query/body/current user, declare route metadata/status, call services, return results. They must not contain substantial business logic or direct DB queries.

### Controller route grouping

Use readable comments to separate groups in long controllers, but avoid decorative-comment noise.

## 5. Service Convention

Services own use cases: business invariants, persistence orchestration, transactions, collaboration with domain services, safe mapping, and meaningful domain/framework exceptions.

### Keep service methods use-case oriented

Prefer intent names such as `createResource`, `publishResource`, `cancelResource`, `approveMembership`, `confirmCompletion`; avoid vague names such as `processData`, `handleRequest`, `doAction`, `saveThing`.

## 6. DTO and Validation Convention

DTOs define transport contracts for bodies, query params, useful structured path input, and OpenAPI-visible responses. Add runtime validators/transforms and OpenAPI metadata/examples.

### Global validation pipe

Configure global validation to whitelist declared fields, transform primitive inputs, optionally forbid unknown fields for strict contracts, and emit a consistent field-error format.

### Do not validate only in the frontend

Every externally supplied value must be validated server-side regardless of client behavior.

## 7. Request and Response Naming

Use stable suffixes such as `CreateResourceRequest`, `CreateResourceResponse`, `UpdateResourceRequest`, `ResourceDetailResponse`, `ListResourcesRequest`, `ResourceListItemResponse`, `PaginationRequest`, `PageMetaResponse` so OpenAPI-generated names remain clear.

## 8. Standard Response Envelope

Use one success/error shape: `{ success, data, message, errors }`. `message` carries the general/form error; `errors` is either `null` or a nested object that mirrors the request DTO shape and contains one message per invalid field.

### Interceptor owns success wrapping

Controllers/services normally return raw application data; a global response interceptor creates the success envelope.

### Skip envelope only for justified endpoints

Allow `@SkipEnvelope()` only for raw/special formats such as CSV, streams/files, webhook compatibility, or specific health probes—not arbitrarily.

## 9. Exception Filters

Centralize transport error formatting.

### HTTP exception filter

Normalize framework/application exceptions into the standard error envelope.

### ORM/database exception filter

Map known persistence failures to safe HTTP semantics, e.g. unique → 409, bad/missing relation → 400, missing record → 404, unavailable DB → 503, unknown DB failure → 500. Never expose raw DB errors, SQL, stack traces, credentials, or internal payloads; log internal details server-side.

## 10. Authentication Guard

Prefer a global guard when most routes are protected: `request → @Public? → Bearer token → verify signature/expiry → optionally verify active server session/token → attach normalized user → continue`.

### Public decorator

Use metadata such as `@Public()` to explicitly bypass global auth instead of manually disabling auth per method.

### Current-user decorator

Use `@CurrentUser()` to inject a typed authenticated principal rather than repeatedly reading `request.user`.

## 11. Authorization / Roles Guard

Authentication identifies the user; authorization decides permission. Use metadata-driven roles/permissions (`@Roles(...)`) with a global guard. For complex systems use policies/abilities while keeping centralized enforcement. Frontend visibility is never security enforcement.

## 12. Rate Limiting

Apply a sensible global baseline; tighten sensitive routes such as login, OTP/password reset, expensive search/report, and public writes. Prefer route overrides over weakening the global limit.

## 13. Middleware Convention

Middleware handles pre-route cross-cutting concerns such as request/correlation IDs, timing/logging, low-level header normalization, and tenant/context extraction where required. Do not put domain business rules, DB-heavy authorization, or response transformation here.

### Request logger

At minimum log `METHOD PATH STATUS DURATION`; production systems should prefer structured logs with correlation IDs.

## 14. Interceptor Convention

Use interceptors around controller execution for success envelopes, response mapping, metrics/timing, framework-appropriate caching, and tracing. Do not hide business logic in interceptors.

## 15. Decorators That Belong in a Generic Starter

Useful defaults: `@ApiRoute(...)`, `@Public()`, `@Roles(...)`, `@CurrentUser()`, `@SkipEnvelope()`. Add repeated metadata decorators such as `@Permissions(...)`, `@RequestId()`, `@CurrentTenant()` only after proven repetition; avoid one-off decorators.

## 16. `ApiRoute` / OpenAPI Route Decorator

A composite route decorator may define summary, status, description, auth, common error flags, response type/array/pagination, custom schema, and envelope behavior. It should standardize common 400/401/403/500 docs, bearer metadata, response schemas, and generated-client stability. It is infrastructure, not a place for domain rules.

## 17. Pagination Convention

Use a shared validated page/limit request with defaults/min/max and a common response shape such as `{ items, meta: { page, limit, total, totalPages } }`. Centralize pagination math. Use cursor pagination when offset/page semantics are unsuitable.

## 18. Database / Prisma Convention

### Prisma service

Use one shared Prisma lifecycle module/provider. The consuming app supplies its generated `PrismaClient` token and datasource-specific factory; feature services inject that client directly.

### Rules

- Never instantiate independent Prisma clients in feature services.
- Use transactions for atomic multi-write business operations.
- Use selective `select`/`include` to avoid leaking sensitive columns.
- Enforce important uniqueness/referential integrity in DB and application when appropriate.
- Commit migration history.
- Never run destructive development migrations against production.

## 19. Transactions

Use transactions when consistency spans multiple DB operations; if one fails, all should fail. Avoid holding DB transactions open around slow external network calls unless architecture explicitly handles the risk.

## 20. Presenter / Mapper Convention

When ORM models differ from public API models, centralize mapping in presenter/mapper files to remove private fields, normalize enums, format nested structures, and keep responses consistent. Do not return raw ORM records by habit.

## 21. Configuration and Secrets

Use a centralized config layer; fail fast when required values are missing. Never hardcode production secrets. Development fallbacks must never silently become production defaults.

## 22. API Versioning and Prefix

Use a clear prefix such as `/api/v1` and choose a versioning strategy before public consumers depend on the API. Do not make incompatible response/semantic changes inside a stable version without coordinating consumers.

## 23. OpenAPI Operation IDs

Use deterministic operation IDs, e.g. controller + method. Choose the naming scheme early because changing operation IDs can rename generated functions/hooks even when HTTP routes stay the same.

## 24. OpenAPI Generation Script

Provide a script that boots the app in documentation mode, applies the same important prefix/pipes/interceptors/filters/operation-ID/auth metadata, generates Swagger/OpenAPI JSON, writes it, and closes the app. Documentation must closely match runtime behavior.

## 25. Useful Generic Scripts

Preserve capabilities for: `build`, `dev`, `lint`, `format`, `typecheck`, `test`, `test:watch`, `test:cov`, `test:e2e`, `openapi:generate`, `prisma:generate`, `prisma:migrate`, `prisma:studio`, seed/dev-seed, and test-DB utilities. Exact names may differ.

## 26. Testing Convention

### Unit/service tests

Cover valid/forbidden transitions, ownership checks, persistence decisions, and error conditions.

### E2E tests

Cover the real HTTP boundary for validation, public/protected auth, roles/permissions, response envelopes, error normalization, and representative happy paths.

### Database tests

Use an isolated test DB or safe mock strategy; never automated-test against production data.

## 27. Error Message Rules

Errors must be useful, sufficiently stable for UI handling, non-sensitive, and field-associated when relevant. Never return raw ORM errors, stack traces, SQL, token contents, internal paths, secrets, or detailed infrastructure topology.

## 28. Import and Naming Rules

Use predictable names: `ResourcesModule`, `ResourcesController`, `ResourcesService`, `CreateResourceRequest`, `ResourceResponse`, `JwtAuthGuard`, `RolesGuard`, `HttpExceptionFilter`, `ResponseEnvelopeInterceptor`, `RequestLoggerMiddleware`, `CurrentUser/Public/Roles`. Use path aliases for stable internal imports where configured.

## 29. What Must Not Be Hardcoded

Do not hardcode DB URLs, JWT secrets, production ports/origins, environment-specific callbacks, user/resource IDs, credentials, permission decisions tied to one UI, generated OpenAPI-client output, or administratively changeable domain values. True code-level invariants may remain constants.

## 30. New Endpoint Checklist

1. Define request/response DTOs.
2. Add validation.
3. Decide public/protected auth.
4. Define roles/permissions.
5. Implement service use case.
6. Use transaction if multiple writes are atomic.
7. Map DB data to a safe response.
8. Add `@ApiRoute`/OpenAPI metadata.
9. Add important tests.
10. Regenerate OpenAPI.
11. Regenerate frontend API client.
12. Run typecheck/lint/tests.

## 31. Preferred Backend Request Lifecycle

```text
HTTP request
→ Middleware
→ Rate-limit guard
→ Authentication guard
→ Authorization/roles guard
→ Validation/transformation pipe
→ Controller
→ Service/domain logic
→ Prisma/database/external services
→ Controller return
→ Response interceptor
→ HTTP response
```

Exceptions: `throw → ORM/HTTP exception filter → standard error envelope → response`. Exact framework ordering may vary by scope; responsibility separation must remain.
