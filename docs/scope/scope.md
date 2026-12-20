# Scope: Better Auth Use Case

A full authentication reference application in Next.js structured with MVVM and SOLID principles. It migrates an existing authentication codebase to a modern auth engine with full feature parity first, then expands into granular permissions, session management, passwordless sign in, and multi tenant organizations.

**Build approach:** Tracer Bullet (vertical slices, each feature built end to end through every layer, working).
**Workflow:** GA (after `/develop`, run `/check verify`, `/test`, fresh model `/check review`, and `/document`). The project default level of rigor. `/architect` is the recommended first stop for a feature with a real decision, but skippable when you already know the build. Any feature can carry its own tag (e.g. `· Beta`) to do more or less.

_These are recommendations to keep your build orderly, not requirements. Skip anything that does not fit: if you already know how to build a feature, use `/develop` and skip `/architect`. You decide when a feature is `done`._

## At a glance

| #   | Feature                                                   | Phase      | Status      |
| --- | --------------------------------------------------------- | ---------- | ----------- |
| A   | Legacy authentication and session layer                   | Existing   | existing    |
| B   | Legacy account settings and role views                    | Existing   | existing    |
| 1   | MVVM architecture and auth foundation                     | Foundation | done        |
| 2   | Coding standards and tooling                              | Foundation | done        |
| 3   | Identity and authorization data model                     | Foundation | done        |
| 4   | Minimalist design system and UI primitives                | Foundation | done        |
| 5   | Email and password sign up, sign in, and route protection | Slice 1    | done        |
| 6   | Email verification                                        | Slice 2    | done        |
| 7   | Forgot and reset password                                 | Slice 2    | done        |
| 8   | Social OAuth sign in and account linking                  | Slice 3    | done        |
| 9   | Two factor authentication                                 | Slice 3    | done        |
| 10  | Account profile and security settings                     | Slice 4    | done        |
| 11  | Permission based access control                           | Slice 4    | done        |
| 12  | Session and device management                             | Slice 5    | done        |
| 13  | Passwordless sign in                                      | Slice 5    | done        |
| 14  | Multi tenant organizations and member invitations         | Slice 5    | done        |

## Existing (pre workflow)

### A. Legacy authentication and session layer · existing

Pre workflow auth covering credential sign in, registration, GitHub and Google OAuth, email verification, password reset, two factor tokens, and route middleware. Code in `auth.ts`, `auth.config.ts`, `middleware.ts`, `routes.ts`, `app/auth/`, `app/data/`, and `prisma/schema.prisma`.

### B. Legacy account settings and role views · existing

Pre workflow protected settings, profile editing, and static `ADMIN` and `USER` role gated views. Code in `app/(protected)/` and `components/auth/`.

## Foundations

### 1. MVVM architecture and auth foundation · done

Define the target stack, MVVM directory boundaries (Models, ViewModels, Views, Services), dependency inversion contracts, environment variable validation, and auth engine setup so every vertical slice builds on clean decoupled layers.
**Done when:** the architecture decision is recorded in a spec, environment validation boots cleanly, and the MVVM skeleton compiles and starts locally.

- [x] Decide the architecture and stack (spec): `/architect mvvm architecture and auth foundation`
- [x] Scaffold from the decision: `/develop mvvm architecture and auth foundation`
- [x] Smoke check it runs: `/test`

Spec [0001](../specs/0001-mvvm-architecture-and-auth-foundation.md) · code in `src/`

### 2. Coding standards and tooling · done

Capture project conventions in root `agents.md`, configure formatting and linting, and verify repository scaffolding against the real codebase.
**Done when:** root `agents.md`, `.prettierrc`, and `.prettierignore` reflect the real project, and lint, format, and typecheck pass cleanly.

- [x] Capture conventions and tooling choices: `/audit`

### 3. Identity and authorization data model · done

Define the core database entities for users, sessions, linked OAuth accounts, verification records, two factor credentials, granular permissions, and organizations so later slices avoid breaking migrations.
**Done when:** schema, relations, constraints, and migration strategy support all parity and expanded slices without breaking changes.

- [x] Design it (spec): `/architect identity and authorization data model`
- [x] Build it: `/develop identity and authorization data model`

Spec [0002](../specs/0002-identity-and-authorization-data-model.md) · code in `prisma/schema.prisma`, `src/models/permission.model.ts`, `src/services/`

### 4. Minimalist design system and UI primitives · done

Establish a Threads inspired minimalist visual language with crisp thin hairline strokes, generous whitespace, and accessible UI primitives (buttons, inputs, forms, cards, dialogs, alerts, badges).
**Done when:** design tokens and base primitives render with consistent thin hairline borders, full keyboard navigation, visible focus states, and ARIA attributes.

- [x] Design it (spec): `/architect minimalist design system and ui primitives`
- [x] Build it: `/develop minimalist design system and ui primitives`

Spec [0003](../specs/0003-minimalist-design-system-and-ui-primitives.md) · code in `design.md`, `src/styles/globals.css`, `src/views/components/ui/`

## Slice 1: Core auth loop

### 5. Email and password sign up, sign in, and route protection · done

The walking skeleton through every MVVM layer: register with email and password, sign in, persist a real session, access a protected route, and sign out.
**Done when:** a user can register, sign in, reach a protected view, get redirected when unauthenticated, and sign out with full keyboard accessibility and clear validation errors.

- [x] Design it (spec): `/architect email and password sign up sign in and route protection`
- [x] Build it: `/develop email and password sign up sign in and route protection`

Spec [0004](../specs/0004-core-email-password-auth-and-route-protection.md) · code in `src/proxy.ts`, `src/viewmodels/actions/auth.actions.ts`, `src/app/auth/`, `src/app/dashboard/`

## Slice 2: Verification and account recovery

### 6. Email verification · done

Verify ownership of email addresses on sign up and email updates before granting credential access.
**Done when:** registration sends a verification email, clicking the link marks the email verified, expired or invalid tokens show clear recovery actions, and unverified credential sign in is blocked.

- [x] Design it (spec): `/architect email verification`
- [x] Build it: `/develop email verification`

Spec [0005](../specs/0005-email-verification-and-password-recovery.md) · code in `src/app/auth/verify-email/`, `src/views/sections/verify-email-section.tsx`

### 7. Forgot and reset password · done

Let users who forgot their password request a time limited reset link and set a new password safely.
**Done when:** requesting a reset sends a one time link without leaking account existence, valid links update the password and invalidate old tokens, and invalid links show an accessible error state.

- [x] Design it (spec): `/architect forgot and reset password`
- [x] Build it: `/develop forgot and reset password`

Spec [0005](../specs/0005-email-verification-and-password-recovery.md) · code in `src/app/auth/forgot-password/`, `src/app/auth/reset-password/`

## Slice 3: Social sign in and two factor security

### 8. Social OAuth sign in and account linking · done

Sign in with GitHub and Google, handle account linking and duplicate email conflicts cleanly, and surface OAuth error states.
**Done when:** users can sign in with GitHub or Google, sessions persist identically to credential accounts, and OAuth errors render clear messages without dead ends.

- [x] Design it (spec): `/architect social oauth sign in and account linking`
- [x] Build it: `/develop social oauth sign in and account linking`

Spec [0006](../specs/0006-social-oauth-and-two-factor-authentication.md) · code in `src/views/components/social-auth-buttons.tsx`, `src/app/auth/error/`

### 9. Two factor authentication · done

Add an optional second verification factor during sign in with enrollment, confirmation, and recovery codes.
**Done when:** users can enable and disable two factor protection, signing in prompts for a valid second factor code, and invalid or expired codes are rejected cleanly.

- [x] Design it (spec): `/architect two factor authentication`
- [x] Build it: `/develop two factor authentication`

Spec [0006](../specs/0006-social-oauth-and-two-factor-authentication.md) · code in `src/app/auth/two-factor/`, `src/views/sections/two-factor-challenge-section.tsx`

## Slice 4: Profile settings and permission based access control

### 10. Account profile and security settings · done

Provide a minimalist settings view through ViewModels where users manage display name, email, password, and two factor status.
**Done when:** authenticated users can update profile fields, change password (for credential accounts), toggle two factor protection, and see immediate accessible feedback.

- [x] Design it (spec): `/architect account profile and security settings`
- [x] Build it: `/develop account profile and security settings`

Spec [0007](../specs/0007-account-settings-and-permission-based-access-control.md) · code in `src/app/settings/`, `src/viewmodels/actions/settings.actions.ts`

### 11. Permission based access control · done

Replace hardcoded `ADMIN` and `USER` role checks with granular permission checks across routes, server handlers, and UI controls.
**Done when:** access decisions evaluate granular permissions rather than role strings, unauthorized actions are blocked on both server and UI, and permission definitions are centralized.

- [x] Design it (spec): `/architect permission based access control`
- [x] Build it: `/develop permission based access control`

Spec [0007](../specs/0007-account-settings-and-permission-based-access-control.md) · code in `src/services/guards/permission.guard.ts`, `src/views/components/permission-gate.tsx`, `src/app/admin/access-control/`

## Slice 5: Expanded authentication use cases

### 12. Session and device management · done

Give users visibility and control over active sessions across devices.
**Done when:** users can view active sessions with device and timestamp metadata, revoke individual sessions, or revoke all other sessions with immediate effect.

- [x] Design it (spec): `/architect session and device management`
- [x] Build it: `/develop session and device management`

Spec [0008](../specs/0008-session-and-device-management.md) · code in `src/app/settings/sessions/`, `src/viewmodels/actions/session.actions.ts`

### 13. Passwordless sign in · done

Allow sign in without typing a password via magic links or passkeys, alongside existing credential and OAuth flows.
**Done when:** users can enroll or trigger passwordless sign in, complete authentication end to end, and see accessible status and fallback states.

- [x] Design it (spec): `/architect passwordless sign in`
- [x] Build it: `/develop passwordless sign in`

Spec [0009](../specs/0009-passwordless-sign-in-and-organizations.md) · code in `src/viewmodels/actions/passwordless.actions.ts`, `src/views/components/passwordless-auth-panel.tsx`, `src/views/components/passkey-enrollment-card.tsx`

### 14. Multi tenant organizations and member invitations · done

Support workspaces where users create organizations, invite teammates by email, switch active organization context, and enforce organization scoped permissions.
**Done when:** a user can create an organization, invite a member who accepts via link, switch active organization context, and see permissions enforced per organization.

- [x] Design it (spec): `/architect multi tenant organizations and member invitations`
- [x] Build it: `/develop multi tenant organizations and member invitations`

Spec [0009](../specs/0009-passwordless-sign-in-and-organizations.md) · code in `src/app/organizations/`, `src/viewmodels/actions/organization.actions.ts`

## Legend

**The decision box.** Every feature carries exactly one, the sub task whose label ends with `(spec)`. Its wording varies (`Design it (spec)` normally, `Decide the architecture and stack (spec)` on the first foundation), so skills locate it by that `(spec)` suffix, never by an exact label. Every other box is an execution box and `/architect` never ticks one.

**Feature lifecycle**: the scope updates as a feature moves; each row is what it shows and who sets it:

| State                        | Set by                                                                                 | The feature shows                                                                                                                                                                                                                            |
| ---------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `planned` · needs a decision | `/scope`                                                                               | one box: `Design it (spec): /architect <feature>`                                                                                                                                                                                            |
| `in-progress` (designed)     | **`/architect` at spec capture**                                                       | `Design it` ticked; spec linked; `Build it: /develop <feature>` + 2 to 5 milestones; the tier's closing boxes (`Verify it` Alpha+, `Test it` Beta+, `Review it` + `Document it` GA); any surfaced follow up enrolled                         |
| `in-progress` (building)     | `/develop`                                                                             | milestone sub boxes tick one by one; code pointer filled                                                                                                                                                                                     |
| `in-progress` (verified)     | `/check verify`                                                                        | `Build it` + milestones ticked; `Verify it` ticked                                                                                                                                                                                           |
| `done`                       | **you, when you decide it is** (any skill sets it when you say so); `/sync` reconciles | boxes you ran ticked, skipped ones marked skipped; the tier's last stage (`Prototype` → after `/develop`; `Alpha` → after `/check verify`; `Beta`/`GA` → after `/test`) is the suggested point to call it done; `/sync` captures conventions |

- **Next step** = the first unticked box (always a command or a tracked milestone).
- **needs a decision** = run `/architect` first; otherwise straight to `/develop` (or `/audit` for standards and tooling). The tag drops once the spec is captured.
- **Atomic build tasks live in the spec's `## Build plan`, not here**: the scope carries only the milestone rollup.
- **Status** `planned` → `in-progress` → `done`, plus `existing` (pre workflow) and `dropped` (de scoped, kept for history).
- **Approach tag** beside a heading (e.g. `· Facade`) overrides the project default for that feature; no tag = inherits it.
- **Workflow tier tag** beside a heading (e.g. `· Beta`, `· Prototype`) sets that one feature's rigor above or below the project default; no tag inherits the default. It decides the feature's check boxes and each skill's next suggestion.
- **Workflow** (header line) is the project default, what runs after `/develop`: **Prototype** = nothing (trust develop's own build time self check); **Alpha** = `/check verify`; **Beta** = `/check verify` then `/test`; **GA** = adds a fresh model `/check review` then `/document`. A feature built on an unratified decision (an `Assumed` spec) stays flagged, but that never blocks `done`.
- **Pointer line** (`spec <n> · code in <path>`): the spec link added by `/architect`, the code path by `/develop`.
