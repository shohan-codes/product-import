# Ecommerce Onboarding Implementation Status

This document maps the product requirements to the implemented vertical slices. The original requirement document is preserved unchanged in `docs/saas-ecommerce-onboarding-requirements.md`.

## Guided onboarding

| Requirement area | Implementation |
|---|---|
| Business | `apps/web/app/[step]/step-1.tsx`, `apps/server/src/onboarding` |
| Preferences | `apps/web/app/[step]/step-2.tsx`, persisted operating/offering model |
| Store | optional slug/theme/branding + image upload |
| Products | manual product, CSV import, provider-neutral platform reference, skip |
| Payments | supported-method discovery, provider reference, COD/manual, skip |
| Delivery | origin/areas/charges/pickup/ETA, digital/service defer flow |
| Team | multi-email invitations, manager/staff roles, optional message, skip |
| Review | saved summary, edit links, idempotent finalization |
| Dashboard | persistent derived checklist, readiness, test order, publish |

## Persistence and safety

- PostgreSQL/Prisma onboarding session is the source of truth; the web does not use local onboarding state as persistence.
- Every step has `pending`, `in_progress`, `completed`, or `skipped` status.
- Overall onboarding has `not_started`, `in_progress`, `completed`, and `dismissed` model support.
- Owner identity comes from JWT claims; onboarding and dashboard queries are owner-scoped.
- Required-step sequencing is enforced by the API and mirrored by web route guarding.
- Finalization runs in one transaction and `Store.onboardingSessionId` is unique, making retry/concurrent completion duplicate-safe.
- Completed onboarding remains completed when the owner edits settings later.

## Launch checklist

All nine required checklist items are represented. Product/payment/delivery/storefront/team state is derived from persisted configuration. Custom-domain defer/complete and tax review are explicit actions. Test order and publish are backend actions; public storefront data is exposed only after publish.

## Provider-neutral boundaries

The requirements do not specify a payment vendor, ecommerce import provider, invitation delivery provider, DNS verifier, tax provider, or production media service. Those edges are intentionally provider-neutral and are documented in `docs/implementation-decisions.md` instead of inventing vendor-specific credentials or APIs.
