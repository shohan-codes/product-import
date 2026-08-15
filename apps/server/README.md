# Product Import API

NestJS + PostgreSQL API for the Product CSV Import PRD: product listing, CSV preview/mapping, background imports, stored progress, SSE updates, failed-record review/retry, history, and failed CSV export.

## Local setup

1. Copy `.env.example` to `.env` and set `DATABASE_URL`.
2. Run the workspace install.
3. Run `pnpm db:migrate`.
4. Run `pnpm --filter server dev`.
5. Run `pnpm --filter web dev`.

This standalone feature does not invent an authentication protocol. Integrate the host application's existing auth/tenant context when one is available.

Swagger is available at `http://localhost:5000/api/docs`.
