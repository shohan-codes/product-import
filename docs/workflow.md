# Client ↔ Backend Workflow and Communication Architecture — Concise

> Generic workflow for a frontend + generated API client + NestJS/OpenAPI backend + middleware/guards/pipes/interceptors/filters + service + ORM/database. Product-specific rules are excluded.

## 1. High-Level Architecture

```text
User/Browser
→ Web UI
→ Feature controller/hook
→ Feature API boundary
→ Generated TanStack Query hook/client
→ Shared fetcher/auth adapter
→ NestJS API
→ Middleware/guards/pipes
→ Controller
→ Service/domain
→ Prisma/repository
→ Database
→ Interceptor/filter
→ Fetcher
→ Query cache
→ UI

Backend DTO/routes → OpenAPI → Orval/generator → generated types/functions/hooks → frontend
```

Core rule: **backend defines contract → OpenAPI publishes it → generator creates client artifacts → frontend consumes them**. Do not maintain duplicate handwritten frontend schemas.

## 2. Main Responsibility Boundaries

- Route/page shell: routing, metadata, composition; not DB/business logic.
- Client component: interaction/UI orchestration; not backend contract definitions.
- TanStack Query: server-state/cache lifecycle; not authorization authority.
- Generated client: typed calls/hooks/types; not hand-edited business logic.
- Shared fetcher: base URL, auth header, parsing/error normalization; not feature UI.
- Middleware: request-wide cross-cutting work; not feature business rules.
- Guards: authentication/authorization; not response presentation.
- Pipes: validation/transformation; not persistence.
- Controller: HTTP → service adapter; not heavy business logic.
- Service: use cases/business rules; not HTTP formatting.
- ORM/repository: persistence; not UI concerns.
- Interceptor: success mapping/cross-cutting wrappers; not DB business rules.
- Filters: exceptions → HTTP errors; not normal success flow.
- OpenAPI: machine-readable contract; not runtime cache/data.

## 3. Build-Time Contract Workflow

```text
Backend DTOs + route decorators
→ Swagger/OpenAPI generation
→ openapi.json/docs endpoint
→ Orval/equivalent
→ generated schemas + request functions + query keys/options + hooks
→ frontend
```

### Step 1: Backend defines DTOs

Request/response DTOs carry validation/transformation plus OpenAPI schema metadata/examples.

### Step 2: Controller defines route metadata

Controller declares method/path, auth, status, summary, response type, common errors, and pagination/array semantics through route/OpenAPI decorators.

### Step 3: Server generates OpenAPI

Generation must apply the important runtime API prefix, validation, envelope metadata, filters, operation-ID strategy, and bearer-auth metadata. Output may be checked JSON or a docs JSON endpoint.

### Step 4: Orval consumes OpenAPI

Generator input is the OpenAPI source; output should use React Query/fetch (or equivalent), tag/module grouping, and the shared fetcher/mutator.

### Step 5: Generator creates client artifacts

Typical outputs: schemas/types, URL/request functions, query keys/options, `useQuery`, `useMutation`, and related helpers.

### Step 6: Optional generator post-processing

Tooling may normalize awkward types, align envelope return types, generate typed examples/placeholders, format output, or create stable exports. This belongs to tooling, not feature code.

### Step 7: Feature API boundary imports generated code

Only the feature API boundary imports generated hooks/functions/types. Route/rendering code consumes stable feature hooks/controllers instead of manually knowing generated names, route strings, or duplicate response interfaces.

## 4. Runtime GET / Query Workflow

```text
open screen
→ client component calls generated query hook(params)
→ TanStack Query decides cache/refetch/retry/cancel
→ generated request builds path/query
→ shared fetcher adds base URL/auth and sends request
→ backend pipeline validates/authenticates/authorizes
→ controller → service → DB
→ interceptor wraps success / filters normalize error
→ fetcher parses + normalizes + optionally unwraps
→ TanStack Query caches result/error
→ UI renders loading/empty/error/data
```

### Browser/client side

Generated hooks receive params and query options such as `enabled`; TanStack Query owns freshness, stale data, retries, and AbortSignal cancellation.

### Generated API function

The generated function builds path/query/body correctly and delegates transport to the shared fetcher.

### Shared fetcher

Responsibilities: prepend base URL, read current token, add Bearer auth, send request, parse JSON/text, normalize non-2xx errors, optionally unwrap `data`, and return the typed result.

## 5. Backend Request Pipeline

```text
Incoming request
→ Middleware
→ Rate-limit guard
→ Authentication guard
→ Authorization guard
→ Validation/transformation pipe
→ Controller
→ Service
→ DB/external integration
→ Interceptor
→ Response
```

Errors: `any layer throws → ORM/HTTP filter → normalized error envelope → fetcher throws ApiError → query error state → UI`. Exact Nest ordering can vary by scope; ownership must stay separated.

## 6. Middleware Phase

Use middleware for request timing/logging, correlation/request IDs, tenant/context extraction, and low-level normalization. Example logging lifecycle: `start → next → response finish → METHOD PATH STATUS DURATION`. Do not put domain decisions here.

## 7. Rate-Limit Guard Phase

Check request count/window before expensive work: under limit → continue; over limit → 429. Fetcher treats the 429 like any normalized HTTP error.

## 8. Authentication Guard Phase

```text
request
→ route @Public? yes: continue
→ no: read Bearer token
→ missing/invalid/expired: 401
→ optionally verify active server session/token record
→ inactive: 401
→ attach AuthUser
→ continue
```

The client only sends the token; the server decides validity.

## 9. Authorization / Roles Guard Phase

If no role/permission metadata exists, continue. Otherwise compare authenticated principal against required role/permission; match → continue, mismatch → 403. Frontend-hidden controls do not replace this.

## 10. Validation Pipe Phase

Validate/transform DTO input before controller execution, reject invalid/unknown fields according to policy, and return the standard field-error envelope. Services should handle business validity, not basic transport-shape validation.

## 11. Controller Phase

Controller stays a small adapter: `HTTP input/current user → typed DTO → service call → result`. Do not manually build the standard success envelope when a global interceptor owns it.

## 12. Service Phase

Use-case flow may be: check business state/ownership → confirm related entities → compute changes → transaction/write → audit/event/notification when needed → safe result. Generic role checks belong in guards; state/ownership business rules belong in service/policy.

## 13. Prisma / Database Phase

Lists commonly do `count + findMany(filters/order/pagination) → map → { items, meta }`. Multi-write use cases use a transaction so all steps commit or all roll back.

## 14. Success Response Interceptor Phase

Controller/service returns raw data; interceptor maps it to `{ success: true, data, message, errors: [] }`. Explicitly skip the envelope only for file/raw/special-format endpoints.

## 15. Error Filter Phase

### Application/framework errors

Normalize `BadRequest`, `Unauthorized`, `Forbidden`, `NotFound`, `Conflict`, etc. into the shared error contract.

### Database errors

Map persistence failures to safe HTTP errors (e.g. unique → 409, missing record → 404, DB unavailable → 503). Never leak raw database details.

## 16. Client Error Workflow

```text
non-2xx normalized JSON
→ fetcher parses
→ throw ApiError(status, errors/messages)
→ TanStack Query sets error state
→ UI maps general/field-specific errors
```

Use one reusable error model across forms and data boundaries.

## 17. Mutation Workflow

```text
user submits
→ generated mutation hook
→ shared fetcher
→ backend validation/business write
→ normalized response/error
→ mutation success/error callback
→ targeted cache update/invalidation
→ optional navigation/form reset/toast
```

### Mutation success rules

After success, choose only what is needed: invalidate list/detail, optimistically update cache, set returned data, navigate, reset form, and/or notify. Avoid broad invalidation by default.

## 18. Authentication Workflow: Login

```text
credentials
→ generated login mutation
→ backend login
→ token + user/session
→ auth store/session manager
→ fetcher token getter now returns token
→ authenticated UI/redirect
```

Later requests: `generated call → fetcher → token getter → Authorization → server JWT guard`.

### Logout

If server sessions are revocable: call logout API → invalidate server session/token → clear client auth → clear/remove protected cached data → redirect. Clearing only local state is insufficient when server logout semantics matter.

## 19. Query Cache and Auth Changes

On login/logout/account switch, clear or selectively remove/invalidate protected queries so data from one user/session cannot appear in another.

## 20. OpenAPI Envelope vs Frontend Return Type

Wire response may be `{ success, data: Resource, message, errors }` while hooks should ideally expose `Resource`.

### Option A — fetcher unwraps `data`

OpenAPI describes envelope; fetcher unwraps runtime `data`; generator/post-processing must make TypeScript return types match the unwrapped result.

### Option B — transform OpenAPI before generation

Runtime still returns envelope; generation-time schema transformation exposes successful `data` directly; fetcher unwraps runtime data too.

Whichever strategy is used, runtime behavior and generated types must agree. Never return unwrapped data while TypeScript claims a full envelope.

## 21. OpenAPI Examples → Loading Placeholders

Optional pipeline: `DTO examples → OpenAPI examples → generation script → typed static examples → placeholderData`. Examples are visual/dev placeholders only, must match schema types, must not enable actions/navigation with fake IDs, and must never contain real secrets or production personal data.

## 22. New API Feature Workflow

### Phase 1 — Contract design

Define method, path, body/query/params, success status, response, auth, roles/permissions, common errors, and pagination/filter semantics.

### Phase 2 — Database/domain design

If persistence changes: schema → migration → regenerate ORM client → update seed/test fixtures.

### Phase 3 — Backend implementation

DTOs → service use case → controller → decorators/guards → presenter/mapper if needed → tests.

### Phase 4 — OpenAPI synchronization

Generate/verify OpenAPI; inspect operation ID, request, response, auth, and schemas.

### Phase 5 — API client generation

Run Orval/equivalent → post-generation scripts → format/build generated package.

### Phase 6 — Frontend integration

Import generated hooks/types → build UI states → mutation success/error behavior → targeted cache update/invalidation.

### Phase 7 — Verification

Run server/web typecheck, lint, tests, build, and manual smoke flow. Do not start with handwritten frontend `fetch()` against an undefined contract.

## 23. Backend-First Contract Change Workflow

Correct: `change backend DTO/presenter → update service mapping → regenerate OpenAPI → regenerate client → compiler reveals affected UI → update UI`. Do not add fields only to handwritten frontend interfaces.

## 24. Frontend-Requested Contract Change Workflow

`UI requirement → define needed API contract → implement backend → document via OpenAPI → regenerate client → finish UI`. Do not reconstruct server-owned rules/data in brittle client code.

## 25. Pagination Workflow

`UI page/filter state → generated hook params → generated query string → validation transform → service where/order/skip/take → DB items/count → page meta → envelope → fetcher unwrap → cache by params/key → UI`. Distinct pagination/filter inputs need distinct stable query keys.

## 26. Search / Debounced Query Workflow

`input → debounced/search-param state → generated query hook → enabled only when valid → server validates allowed filters → indexed DB search → cache by search params`. Debounce reduces client request volume; server still owns validation/filter rules.

## 27. File / CSV Export Workflow

`UI action → typed endpoint → backend auth/authz → service creates export → @SkipEnvelope → raw file/stream → client handles Blob/text download`. OpenAPI must describe the content type correctly.

## 28. Public vs Protected Request Workflow

### Public endpoint

`client → auth guard sees @Public → no user required → validation → controller/service`.

### Protected endpoint

`fetcher adds token → auth guard validates token/session → request.user → roles/permission guard → @CurrentUser in controller → service ownership/business checks`. Public access must be explicit metadata, not accidental missing auth infrastructure.

## 29. How Frontend Hooks Relate to HTTP

```text
useResourcesList(...)
→ query options/query key
→ resourcesList(...)
→ GET /api/v1/resources?...
→ fetcher(...)
```

Debug by ownership: cache issue → query config/key; bad URL/params → generated request/OpenAPI; missing token → fetcher/auth bridge; 401/403 → guards/session/roles; 400 → DTO/payload; 500 → service/DB/logs; wrong TS type → OpenAPI/generation pipeline.

## 30. Debugging by Layer

### UI is wrong, no request sent

Inspect component state, query `enabled`, form handler, mutation invocation.

### Request URL/body is wrong

Inspect OpenAPI path/parameter definitions, generated function, hook arguments.

### Authorization header missing

Inspect auth/session store, token-getter bridge, fetcher headers.

### Server returns 400

Inspect DTO validators/transforms, unknown fields, body/query shape.

### Server returns 401

Inspect Bearer presence, JWT secret/expiry, server session revocation/expiry, `@Public` metadata.

### Server returns 403

Inspect role/permission metadata, `request.user`, ownership/policy rules.

### Server returns 409

Inspect business conflicts, unique-constraint mapping, existing resource state.

### Server returns 500/503

Inspect server logs, service exceptions, ORM/DB availability, external integrations.

### Request succeeds but frontend type is wrong

Inspect response DTO/OpenAPI schema, envelope strategy, OpenAPI transform, Orval output, post-generation scripts. Do not patch generated files first.

## 31. CI / Delivery Workflow

```text
install
→ generate ORM client
→ typecheck server
→ server tests
→ generate OpenAPI
→ generate API client
→ typecheck web
→ lint
→ build
```

Stricter CI regenerates committed artifacts and fails if they are stale, preventing the frontend from compiling against outdated contracts.

## 32. Local Development Workflow

Clean setup: `install → env → DB → ORM generate → migrations → seed if needed → backend → OpenAPI/client generation → frontend`.

Normal contract work: `backend contract change → regenerate client → frontend update`. Pure visual frontend changes need no regeneration.

## 33. Common Anti-Patterns

### Anti-pattern: frontend manually duplicates API types

Problem: drift. Fix: generated types.

### Anti-pattern: feature component manually builds auth headers

Problem: duplicated security plumbing. Fix: shared fetcher/mutator.

### Anti-pattern: controller queries Prisma directly everywhere

Problem: transport/business coupling. Fix: controller → service → persistence.

### Anti-pattern: service returns HTTP envelopes

Problem: transport-aware business layer. Fix: global interceptor.

### Anti-pattern: every route catches exceptions manually

Problem: repetitive/inconsistent errors. Fix: throw meaningful exceptions; normalize globally.

### Anti-pattern: generated API files are edited manually

Problem: regeneration overwrites fixes. Fix: correct backend/OpenAPI/generator/fetcher source.

### Anti-pattern: frontend role checks are treated as security

Problem: endpoint remains directly callable. Fix: server guard/policy enforcement.

### Anti-pattern: after mutation, invalidate all queries

Problem: unnecessary traffic/UI churn. Fix: only affected keys.

## 34. Generic Communication Contract

### Request

Versioned method/path + validated params/query/body + optional Bearer auth + explicit content type.

### Success

`{ success: true, data: <typed payload>, message: "", errors: [] }`

### Error

`{ success: false, data: null, message: <summary>, errors: <nested DTO-shaped field errors | null> }`

### Generated client surface

Prefer typed frontend hooks/functions that return useful `data` directly while preserving normalized typed errors.

## 35. One Complete Example

Assume **Create Resource**.

### A. Backend DTO

Define `CreateResourceRequest` with OpenAPI metadata and string/length validation.

### B. Controller

`POST /resources` + `@ApiRoute(...)` + `@CurrentUser()` + `@Body()` → `resourcesService.create(user, dto)`.

### C. Service

Apply business rules and create the resource through Prisma using the authenticated owner ID and validated DTO.

### D. OpenAPI

Documents method/path, request DTO, success response/envelope, bearer security, errors, and stable operation ID.

### E. Generator

Produces request function, mutation hook, request/response types, query-key helpers as applicable.

### F. Frontend

Client form uses generated request type + mutation; on success invalidates only the affected resource-list key; renders pending and normalized errors.

### G. Runtime

`submit → generated mutation → fetcher adds token → middleware logs → throttler → JWT guard → roles guard if needed → ValidationPipe → controller → service → Prisma → success interceptor → fetcher unwrap → mutation success → targeted list invalidation → refreshed UI`.

This is the reusable communication model.

## 36. Final Rule of Thumb

```text
UI interaction?                 → client component
Remote-state lifecycle?         → TanStack Query
HTTP transport/auth parsing?    → shared fetcher
API shape/type?                 → backend DTO + OpenAPI
Authentication?                 → guard/session layer
Role/permission enforcement?    → authz guard/policy
Input-shape validation?         → DTO + pipe
Business behavior?              → service/domain
Persistence?                    → Prisma/repository
Success wrapping?               → interceptor
Exception normalization?        → filter
Generated client code?          → generator owns it
```

Consistent boundaries matter more than exact library choices.
