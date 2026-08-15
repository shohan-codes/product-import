# Background Product CSV Import System

Full-stack implementation of the Product CSV Import PRD.

## Scope

- Product list with search, pagination, and status filtering
- Five-step CSV import modal: file, mapping, preview, submit, progress
- CSV validation with `csv-parse`
- Kysely + PostgreSQL persistence
- Background import worker with lease-based duplicate-job protection
- Server-Sent Events plus progress API recovery
- Partial failures, failed-record review, individual/all retries, failed CSV export
- Import history

Authentication UI is intentionally not part of this feature. The API consumes workspace/user identity from the host application or gateway (`x-workspace-id`, `x-user-id`); local development can use `WORKSPACE_ID` and `USER_ID` from `apps/server/.env`.

## Local setup

```bash
pnpm install
cp apps/server/.env.example apps/server/.env
cp apps/web/.env.example apps/web/.env.local
pnpm db:migrate
pnpm dev
```

Web: `http://localhost:3000`  
API: `http://localhost:5000/api/v1`  
Swagger: `http://localhost:5000/api/docs`

## Checks

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

`packages/**` contains the shared template infrastructure and is not modified by this feature.
