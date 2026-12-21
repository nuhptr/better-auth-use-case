# 0009. Passwordless Sign In and Multi-Tenant Organizations

**Date**: 2026-12-21
**Status**: Accepted

## Summary

This specification defines Feature 13 (Passwordless Sign In — Magic Link and Passkey) and Feature 14 (Multi-Tenant Organizations and Member Invitations) in Slice 5: non-enumerating Magic Link dispatch, WebAuthn Passkey support via Better Auth, multi-tenant organization workspace creation, active workspace switching, PBAC-scoped member invitations, and invitation acceptance.

## Context

Users increasingly prefer passwordless sign-in options (email Magic Links and hardware/platform Passkeys) alongside traditional credentials and OAuth. At the same time, multi-tenant collaboration requires users to create isolated organization workspaces, switch their active workspace context, invite teammates by email, and accept invitations—while enforcing granular organization-scoped PBAC permissions (`organization:create`, `organization:read`, `organization:members:invite`).

## Decision

### 1. Domain Contracts (`src/models/organization.model.ts`)

- **Zod v4 schemas**:
  - `createOrganizationSchema`: Validates organization `name` (2–80 chars) and lowercase kebab-case `slug` (2–60 chars, `/^[a-z0-9-]+$/`).
  - `inviteMemberSchema`: Validates `organizationId`, normalized email, and workspace `role` (`"member" | "admin"`).
  - `switchOrganizationSchema`: Validates target `organizationId`.
  - `acceptInvitationSchema`: Validates `invitationId`.
  - `magicLinkSignInSchema`: Validates normalized `email` and optional `callbackUrl`.
- **Presentation interfaces**:
  - `OrganizationSummary`, `OrganizationMemberSummary`, `OrganizationInvitationSummary`, and `OrganizationWorkspaceSnapshot`.

### 2. Passwordless Server Action (`src/viewmodels/actions/passwordless.actions.ts`)

- `sendMagicLinkAction`: Validates `magicLinkSignInSchema`, normalizes `callbackUrl` via `sanitizeCallbackUrl` to prevent open redirects, invokes `betterAuthInstance.api.signInMagicLink({ body: { email, callbackURL }, headers })`, and always returns an accessible, generic confirmation message so account existence is never leaked.

### 3. Organization Server Actions (`src/viewmodels/actions/organization.actions.ts`)

- `createOrganizationAction`: Enforces `PERMISSION_CODES.ORGANIZATION_CREATE` via `evaluatePermission`, validates `createOrganizationSchema`, calls `betterAuthInstance.api.createOrganization`, and revalidates `/organizations`.
- `setActiveOrganizationAction`: Enforces `PERMISSION_CODES.ORGANIZATION_READ` via `evaluatePermission`, validates `switchOrganizationSchema`, calls `betterAuthInstance.api.setActiveOrganization`, and revalidates `/organizations` and `/dashboard`.
- `inviteOrganizationMemberAction`: Enforces `PERMISSION_CODES.ORGANIZATION_MEMBERS_INVITE` scoped to `organizationId` via `evaluatePermission`, validates `inviteMemberSchema`, calls `betterAuthInstance.api.createInvitation`, and revalidates `/organizations`.
- `acceptOrganizationInvitationAction`: Enforces an authenticated session via `requireAuthenticatedSession`, validates `acceptInvitationSchema`, calls `betterAuthInstance.api.acceptInvitation`, and revalidates `/organizations` and `/dashboard`.

## Build Plan

- [x] Define passwordless and multi-tenant organization schemas and interfaces in `src/models/organization.model.ts`.
- [x] Implement `sendMagicLinkAction` in `src/viewmodels/actions/passwordless.actions.ts`.
- [x] Implement `createOrganizationAction`, `setActiveOrganizationAction`, `inviteOrganizationMemberAction`, and `acceptOrganizationInvitationAction` in `src/viewmodels/actions/organization.actions.ts`.
- [ ] Build Magic Link & Passkey sign-in UI, passkey security management, `/organizations`, and `/organizations/invitations/[invitationId]` pages.
- [ ] Verify passwordless and multi-tenant organization flows with unit and E2E tests.
