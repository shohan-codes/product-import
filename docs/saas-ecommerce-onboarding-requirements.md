# SaaS Ecommerce Onboarding

> **Feature Requirements**  
> Product requirement document

A guided setup experience that takes a newly registered user from account creation to a launch-ready ecommerce store.

| Field | Details |
|---|---|
| **Scope** | Business setup, store configuration, products, payments, delivery, team access, and launch readiness |
| **Primary user** | New store owner or workspace owner |
| **Outcome** | Configured store, activated plan or trial, and a personalized dashboard checklist |

> The onboarding flow must save progress continuously, support optional steps, and remain safe against duplicate submissions.

## 1. Feature Overview

Build a guided onboarding flow that helps new users create and configure their ecommerce store after registration. The flow should collect essential business information, establish the initial store configuration, and guide users toward launching their store.

Users must be able to skip optional steps, save their progress, leave the application, and resume from the last incomplete step.

### Primary objectives

- Reduce the time and effort required to create a usable store.
- Collect only the information needed to establish the initial business and store configuration.
- Make incomplete setup visible without blocking users from exploring the dashboard.
- Provide a reliable, resumable flow across desktop and mobile devices.

### Onboarding journey

1. Business
2. Preferences
3. Store
4. Products
5. Payments
6. Delivery
7. Team
8. Review
9. Dashboard

> **Entry rule:** a newly registered owner who has not completed onboarding should be redirected to the first incomplete required step.

## 2. Onboarding Steps

### 1. Business Information

Collect the information required to establish the store's default business context.

- Business or store name
- Business type or industry
- Business email and phone number
- Country, default currency, and time zone

### 2. Store Preferences

Understand the operating model and adapt later setup choices.

- Online-only, physical store, or both
- Products, services, or both
- Estimated number of products
- Current selling channels
- Existing website or store URL
- Primary business goal

### 3. Store Setup

Create the initial storefront identity and appearance.

- Generate or customize the store URL
- Select a store theme
- Upload a logo and choose brand colors
- Add a short store description

This step is optional. All information must remain editable from store settings.

### 4. Product Setup

Help the owner establish the initial catalog or defer it until later.

- Add the first product manually
- Import products using a CSV file
- Import products from an existing platform
- Skip product setup
- For manual creation, collect name, price, category, inventory, and image

### 5. Payment Configuration

Present supported payment options and make readiness clear.

- View available payment methods
- Connect a payment provider
- Configure cash on delivery or manual payment
- Skip payment setup

If no usable payment method is configured, clearly show that the store is not ready to process paid orders.

### 6. Delivery Configuration

Capture the minimum information needed to calculate and communicate delivery.

- Shipping origin and supported delivery areas
- Standard delivery charge
- Free delivery threshold
- Local pickup option
- Estimated delivery time

Allow this step to be skipped when the business sells only digital products or services.

### 7. Invite Team Members

Allow the owner to prepare team access during setup.

- Invite one or more team members by email
- Assign a role to each invitation
- Include an optional personal message
- Skip team invitations

### 8. Review and Complete

Show a clear summary before finalizing the store setup.

- Business information
- Store URL and branding
- Number of products added
- Payment and delivery status
- Invited team members
- Links to return to any previous step and make changes

#### Completion actions

- Create the store or workspace and assign the current user as owner.
- Persist onboarding data and apply selected defaults.
- Create initial roles and permissions.
- Activate the selected subscription or trial.
- Redirect the user to the store dashboard.
- Display the post-onboarding setup checklist.

## 3. Post-Onboarding Checklist

After onboarding, display a persistent launch checklist on the dashboard. Each item should show its completion status and link to the relevant configuration page.

| Checklist item | Expected result |
|---|---|
| Add products | At least one active product exists |
| Configure payments | At least one usable payment method is enabled |
| Configure delivery | A valid delivery method exists when required |
| Customize storefront | Store branding or theme has been reviewed |
| Connect custom domain | Domain is connected or intentionally deferred |
| Configure taxes | Applicable tax behavior has been reviewed |
| Invite team members | An invitation is sent or the item is dismissed |
| Place a test order | A test order completes successfully |
| Publish store | The storefront is publicly available |

## 4. Functional Requirements

- Save progress after every successful step submission.
- Allow backward and forward navigation without losing saved data.
- Allow optional steps to be skipped and resumed later.
- Resume onboarding from the last incomplete required step.
- Validate required inputs before continuing.
- Prevent access to another store's onboarding data.
- Prevent duplicate records when requests are retried or submitted repeatedly.
- Provide responsive desktop and mobile layouts.
- Display clear loading, validation, success, empty, and error states.
- Track the completion status of each onboarding step.
- Allow collected information to be edited later from settings.

## 5. Status Model

Track both the overall onboarding lifecycle and the status of each individual step.

| Level | Status | Meaning |
|---|---|---|
| Overall | `not_started` | No onboarding step has been saved |
| Overall | `in_progress` | At least one step is started but onboarding is incomplete |
| Overall | `completed` | All required steps and finalization are complete |
| Overall | `dismissed` | The user intentionally exited an optional onboarding experience |
| Step | `pending` | Step has not been started |
| Step | `in_progress` | Step contains incomplete or partially saved data |
| Step | `completed` | Step requirements are satisfied |
| Step | `skipped` | Optional step was deferred by the user |

## 6. Acceptance Criteria

- A newly registered owner is redirected to onboarding when onboarding is incomplete.
- The owner can create and configure a store through the guided steps.
- Progress remains saved after refresh, logout, or leaving the application.
- Optional steps can be skipped without blocking completion.
- Required business information must be valid before onboarding can finish.
- Final submission creates required store records only once.
- Successful completion redirects the owner to the correct store dashboard.
- The dashboard checklist accurately reflects the current configuration.
- Users who completed onboarding are not redirected back into the flow.
- Collected information can be updated later from store settings.

> **Definition of done:** the complete flow is responsive, resumable, authorization-safe, idempotent, and verified across success, validation, retry, and partial-setup scenarios.
