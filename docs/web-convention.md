# Frontend Code Writing Convention — Concise

> Generic baseline for **Next.js App Router + React + TypeScript + Tailwind CSS + shadcn-style shared UI + TanStack Query**. Product-specific routes and domain rules are intentionally excluded.

## 1. Responsibility Boundaries

- `app/**`: routing, layouts, metadata, route composition.
- `components/**`: app-level reusable composition/wrapper components.
- `features/<feature>/**`: vertical-slice API boundary, state/controllers, feature components, config, and domain-facing types.
- `hooks/**`: app-wide hooks only; feature hooks belong under `features/<feature>/hooks`.
- `lib/**`: small framework/application utilities; no React components.
- `packages/common/react/**`: cross-project UI primitives, providers, generic state/rendering helpers, reusable hooks/session mechanics, API-error form adapters, and domain-agnostic utilities.
- `packages/api/**`: generated API functions/hooks/types plus shared transport.

Do not move feature-specific business UI into `packages/common/react` merely to call it reusable.

## 2. Server vs Client Components

Keep `page.tsx` and `layout.tsx` as Server Components unless browser state, effects, event handlers, client-only hooks, or mutable stores require a client boundary. Add `"use client"` to the narrowest component that needs it.

## 3. Shared UI First

Before creating a primitive, check `@workspace/react/components/shadcn/*`. Prefer the shared Button, Card, Dialog, Tabs, Table, Field, Input, Select, Sheet, Sidebar, Tooltip, etc. Put reusable composed components in `@workspace/react/components/custom/*`. Extend a primitive only when the behavior is broadly reusable.

Use Remix Icon components instead of handwritten SVG for normal application icons.

## 4. Styling Convention

- Use semantic tokens such as `bg-background`, `text-foreground`, `bg-card`, `text-muted-foreground`, `border-border`, `bg-primary`.
- Avoid project-brand hex/RGB values in feature code. Theme colors belong in shared CSS variables.
- Prefer canonical Tailwind utilities over arbitrary values.
- Use `cn()` for conditional class composition.
- Keep the default shared theme neutral; product branding is added by the actual project.

## 5. Container Query Layout

Application shells should establish `@container`; child layout adapts with `@2xl`, `@5xl`, etc. Prefer container queries for reusable dashboard/page composition instead of coupling components to the viewport.

`Container` is the single app-level source of max width and horizontal page padding. Avoid repeating max-width/padding rules across routes.

## 6. Page Shell Convention

Reusable dashboard-style routes may compose:

```text
layout
→ @container shell
→ PageHeaderView
→ DashboardTabs (when needed)
→ route children
→ DashboardShell
→ Container
→ feature sections
```

`DashboardShell` owns page-header registration, document title behavior for client dashboards, common content spacing, and optional query-state wrapping. It must not contain product business rules.

## 7. Page Header Convention

`PageHeaderView` renders the shared visual header. `SetPageHeader`/the header store lets nested pages declare title/eyebrow/description without duplicating layout markup. Keep only display metadata in this store; do not turn it into a general global state store.

## 8. Query Provider

Use the shared `@workspace/react/components/custom/query-provider`; pass app-specific QueryClient defaults from the app root. Defaults such as stale time, retry, and focus refetch should be intentional and globally reasonable; feature hooks may override them when needed. Never create a new QueryClient per render.

## 8.1 Shared session/auth mechanics

Use `@workspace/react/hooks/create-session-store` for generic persisted token/user/hydration state and `@workspace/react/components/custom/access-gate` for generic access/fallback rendering. Keep route redirects, login paths, generated auth API wiring, authorization policy, and app-specific session semantics in `apps/web`. Shared code must not know `/login`, product roles, or feature routes.

## 9. Theme Provider

Use one root theme provider. Shared primitives consume design tokens and should not know product branding. Theme controls/hotkeys may live in the provider layer when they are application-wide behavior.

## 10. Generated API Boundary

Route files, rendering components, stores, and general app utilities must not import `@workspace/api` directly. Each feature exposes a small `features/<feature>/api.ts` boundary that imports generated hooks/functions/types and gives the rest of the web app stable domain-facing names. Do not duplicate backend response interfaces or handwritten route strings when the endpoint exists in OpenAPI.

## 11. Feature Controller / Hook Convention

Keep state management and API orchestration outside rendering components. A feature hook/controller may coordinate feature API hooks, local form state, cache updates, navigation, mutation lifecycle, and normalized validation errors. Rendering components consume that controller and stay declarative.

Prefer intent names such as `useProjectList`, `useAccountSettings`, `useResourceEditor` rather than vague names like `useData`.

Major components follow the Composite Component Pattern: the exported main component only composes a screen/section component; declarative sub-components live below it or in the feature component folder. Extract repeated behavior/layout into wrapper components before duplicating it across pages.

## 12. Query Data Must Be Defined Deliberately

When a screen depends on `placeholderData` or `initialData`, use a helper such as `getDefinedQueryData()` to make the invariant explicit. Do not scatter non-null assertions through components.

## 13. `Box` Query-State Convention

`@workspace/react/components/custom/box` is the generic query-aware rendering boundary. It accepts one query or multiple coordinated queries and owns standard error/empty rendering.

```text
query/query[]
→ error? render retry state
→ empty primary data? render empty state
→ otherwise render children
→ placeholder/streaming state styles Box.* descendants
```

Use `Box.h1`, `Box.p`, `Box.div`, `Box.span`, `Box.dl`, etc. for content that should visually become placeholder skeletons while query placeholder data is active. Use `withBox(Component)` for existing components such as table rows/headers that need the same streaming behavior.

Do not write bespoke loading/error/empty markup for every data section when `Box` fits. Override its messages when the context needs clearer copy.

## 14. Placeholder Data

Typed placeholder data may come from generated OpenAPI examples or local schema-valid factories. Placeholder values are visual scaffolding only:

- keep the exact generated response type;
- never use real secrets/personal data;
- avoid enabling destructive actions from fake IDs;
- distinguish placeholder streaming visually through `Box`;
- do not confuse background refetch with initial placeholder loading.

## 15. Table Convention

Use the shared table primitives. When rows/headers participate in Box streaming state, expose small wrappers such as `BoxTableRow`/`BoxTableHeader` via `withBox` rather than duplicating skeleton classes in every table.

## 16. Mutation Convention

`user action → generated mutation → backend → success/error callback → targeted cache update/invalidation → optional toast/navigation/reset`. Invalidate only affected query keys; avoid broad cache invalidation by default.

## 17. Empty/Error/Loading States

Every async screen must account for loading/placeholder, empty, error/retry, and data states. Standardize these through shared primitives. Error copy should help the user understand what failed without exposing implementation details.

### Field validation errors

The shared fetcher preserves nested DTO-shaped validation errors, and `@workspace/react/hooks/use-api-error-state` maps them into generic typed form-error state. Forms consume the generated request shape directly, e.g. `errors.invitations?.[index]?.email`; do not build string paths, aliases, or duplicate field maps. Editing a field clears only that field's local error. General errors come from `message` and render separately from field errors.

## 18. State Placement

Use:

- TanStack Query for server state;
- React state for local component state;
- URL/search params for shareable route state;
- Zustand or another global client store only for genuinely cross-component client state such as a shared page-header channel.

Do not mirror query data into a global store without a concrete need.

## 19. Component Reuse Rule

Keep route-only components close to their route. Promote them to `apps/web/components` only after they become app-wide composition pieces. Move components, hooks, state helpers, and utilities to `packages/common/react` when they are domain-independent and reusable across applications. Shared code must not import feature APIs, app stores, route config, environment-specific endpoints, or product terminology. Keep only app bindings such as Next routing, environment-specific endpoints, generated feature API wiring, and product-specific session policy in `apps/web`.

## 20. Naming and Imports

- Use kebab-case filenames.
- Use PascalCase exported components.
- Prefer `@/` for app-local imports and `@workspace/*` for workspace packages.
- Import from the public package path instead of reaching into another package's private filesystem.

## 21. Next.js APIs

Use `next/link` for internal navigation, Metadata APIs for document metadata, and framework-native routing/navigation APIs. Read the installed Next.js version documentation before relying on APIs that may have changed.

## 22. What Must Not Be Hardcoded

Do not hardcode project names, tenant/account IDs, production API URLs, production origins, currency/business constants, feature-specific nav items, or generated API data in generic shared components. Product defaults belong to the real project layer or environment/config.

## 23. New Screen Checklist

1. Decide Server vs Client Component boundaries.
2. Reuse `Container`/page shell components.
3. Reuse shared UI primitives before creating new ones.
4. Consume generated API hooks/types.
5. Define query keys/options/placeholder behavior.
6. Handle error/empty/loading/data states, preferably with `Box`.
7. Use targeted mutation invalidation.
8. Verify container-query responsiveness.
9. Run typecheck/lint/tests/build.
