# @workspace/react

Cross-project UI primitives, reusable React hooks, and domain-agnostic utilities.

## Structure

- `src/components/shadcn`: shadcn registry/design-system primitives. Keep these close to generated shadcn structure so registry updates stay isolated.
- `src/components/custom`: reusable composed components and providers built on top of shadcn primitives. These must remain domain-agnostic.
- `src/hooks`: reusable React state/behavior hooks, typed API-error form state, hydration, and persisted-session mechanics without feature DTO dependencies.
- `src/lib`: pure utilities and shared structural types.
- `src/styles`: shared design tokens and global styles.


## Build

`@workspace/react` is a precompiled workspace package. `tsdown` compiles `src/` into `dist/`, and package exports point runtime and TypeScript consumers at those emitted files.

```bash
pnpm --filter @workspace/react build
```

For development, `pnpm dev` runs `tsdown --watch` for this package. Turborepo builds upstream packages before starting persistent dev tasks, so consumers never need to compile `src/` directly.

The build is ESM-only, targets browsers, preserves the source module layout, and emits JavaScript source maps plus TypeScript declarations/declaration maps. A post-build check also verifies that every source module emitted JavaScript/declarations and that `use client` directives were preserved. Runtime dependencies stay external.

## Boundary

Shared code must not depend on app routes, feature API modules, app auth stores, generated product DTOs, environment-specific endpoints, or product terminology. Generic transport primitives such as the shared `ApiError` class are allowed when the hook remains endpoint-agnostic. Keep those adapters and policies in the consuming app.


## Component imports

Import shadcn primitives explicitly from the `shadcn` namespace:

```ts
import { Button } from "@workspace/react/components/shadcn/button"
```

Import reusable composed components from `custom`:

```ts
import { FormField } from "@workspace/react/components/custom/form-field"
```

The shadcn CLI aliases are configured so `ui` writes to `src/components/shadcn` and general reusable components write to `src/components/custom`. Do not place component files directly under `src/components`.
