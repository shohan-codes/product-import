# Ecommerce Onboarding — Implementation Decisions

This file records implementation choices for areas the feature requirements intentionally leave provider-specific or undefined. It keeps those choices visible instead of presenting them as requirements.

## Provider-neutral boundaries

- **Payment providers:** the onboarding API supports a generic connected-provider entry plus cash-on-delivery and manual payment. No Stripe, PayPal, or other vendor is assumed. A real provider adapter can replace the generic account-reference flow without changing onboarding ownership/status rules.
- **Existing-platform product import:** onboarding stores the source platform name and store URL. Provider-specific authorization, credential exchange, pagination, and catalog mapping are not implemented because no platform/API contract is specified in the requirements.
- **Team invitation delivery:** invitation records and roles are persisted. An email/SMS delivery provider is not assumed; production delivery can be attached to the invitation creation boundary.
- **Image storage:** logo/product images use a local filesystem `MediaService` by default (`UPLOAD_DIR`). Replace that service with object/cloud storage for distributed production deployments while keeping the same public media URL contract.

## Product defaults

- **Themes:** the web includes three built-in starter themes (`minimal`, `editorial`, `bold`) so the required theme-selection step is usable. The requirement does not prescribe a theme catalog.
- **Initial roles:** finalization creates `owner`, `manager`, and `staff`. The requirement asks for initial roles/permissions but does not name them.
- **Trial:** onboarding activates the `trial` plan by default. The requirements do not prescribe a trial duration. `TRIAL_DAYS` is therefore optional; when omitted, `trialEndsAt` remains `null`.

## Readiness behavior

- A test order is an idempotent store-level readiness record and can only complete after products, payment, and required delivery are configured.
- Publishing requires the same core order readiness plus a successful test order. Publishing sets `publishedAt`; only published stores are returned by the public storefront endpoint.
- Custom-domain connection and tax review remain explicit checklist actions because external DNS/tax-provider contracts are outside the requirements.

## Onboarding state and API contract

- **Temporary onboarding state:** step progress, product drafts, payment drafts, and team invitation drafts live as JSON on `OnboardingSession`. They are owned by one session and are not queried independently. Final `Product`, `PaymentMethod`, and `TeamInvitation` records remain relational.
- **Validation errors:** field errors mirror request DTO structure. Nested objects and arrays stay nested, so clients read errors such as `errors.invitations?.[index]?.email` without string paths or aliases.
- **Domain identifiers:** Prisma enums are the server source of truth where available. Fixed non-Prisma API values are defined once on the server and exposed through OpenAPI; web code consumes Orval-generated values rather than duplicating strings.
- **Onboarding responses:** `GET /onboarding` returns the full resumable snapshot. Step mutations return required progress metadata plus only the changed section and any cross-section side effect needed to keep the client cache correct.
