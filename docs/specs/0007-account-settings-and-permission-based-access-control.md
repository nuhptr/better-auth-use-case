# 0007. Account Settings and Permission-Based Access Control

**Date**: 2026-12-21
**Status**: Accepted

## Summary

This specification defines Slice 4 (Features 10 and 11): authenticated profile and security settings management (`updateProfileAction`, `changePasswordAction`, `unlinkAccountAction`) and centralized granular Permission-Based Access Control (PBAC) enforcement, role seeding, and user role assignment management.

## Context

Authenticated users need a cohesive control center to update their display name and email address, rotate credential passwords, and manage linked social accounts. Simultaneously, administrative and sensitive actions must never rely on hardcoded `ADMIN` or `USER` role string checks; instead, every guard, Server Action, and UI control must evaluate granular permission codes from `PERMISSION_CODES` through the `PermissionService` port.

## Decision

### 1. Account Profile and Security Settings (Feature 10)

- **Domain contracts (`src/models/settings.model.ts`)**: Defines Zod v4 schemas (`updateProfileSchema`, `changePasswordSchema`, `unlinkAccountSchema`) and presentation interfaces (`LinkedAccountSummary`, `AccountSettingsSnapshot`).
- **Email change support**: `user.changeEmail.enabled = true` in `src/services/adapters/better-auth.ts` allows `betterAuthInstance.api.changeEmail` to initiate verified email address transitions using the configured `EmailService`.
- **Server Action ViewModels (`src/viewmodels/actions/settings.actions.ts`)**:
  - `updateProfileAction`: Enforces `profile:update` via `evaluatePermission`, calls `betterAuthInstance.api.updateUser` when the name changes and `betterAuthInstance.api.changeEmail` when the email changes, then revalidates `/settings` and `/dashboard`.
  - `changePasswordAction`: Enforces `security:manage`, validates current password and matching new password confirmation, calls `betterAuthInstance.api.changePassword` with optional `revokeOtherSessions`, and revalidates `/settings`.
  - `unlinkAccountAction`: Enforces `security:manage`, resolves the target connected account from `listUserAccounts`, calls `betterAuthInstance.api.unlinkAccount`, and revalidates `/settings`.

### 2. Granular Permission-Based Access Control (Feature 11)

- **Authorization guard (`src/services/guards/permission.guard.ts`)**: Exports `PermissionGuardResult`, `PermissionDeniedError`, `evaluatePermission(requiredPermission, organizationId?, permissionService?)`, and `requirePermissionOrThrow(...)`. Depends on the `PermissionService` port (defaulting to `prismaPermissionService`) to uphold Dependency Inversion and enable isolated unit testing.
- **PBAC domain models (`src/models/settings.model.ts`)**: Defines `assignRoleSchema`, `revokeRoleAssignmentSchema`, and `AccessControlUserSummary`.
- **PBAC administration actions (`src/viewmodels/actions/access-control.actions.ts`)**:
  - `seedDefaultAccessRolesAction`: Idempotently upserts every entry in `PERMISSION_CATALOG` into `Permission`, creates starter `AccessRole` records (`Standard Member`, `Workspace Coordinator`, `Security Administrator`) mapped to granular permission codes, and bootstraps `Security Administrator` on the authenticated caller if they have no persisted assignments yet.
  - `assignRoleAction`: Enforces `access-control:manage` via `evaluatePermission`, delegates to `prismaPermissionService.assignRoleToUser`, and revalidates `/admin/access-control`.
  - `revokeRoleAssignmentAction`: Enforces `access-control:manage` via `evaluatePermission`, delegates to `prismaPermissionService.revokeRoleFromUser`, and revalidates `/admin/access-control`.

## Build Plan

- [x] Define settings and PBAC schemas and interfaces in `src/models/settings.model.ts`.
- [x] Implement `evaluatePermission` and `requirePermissionOrThrow` in `src/services/guards/permission.guard.ts`.
- [x] Enable `user.changeEmail` in `src/services/adapters/better-auth.ts`.
- [x] Implement `updateProfileAction`, `changePasswordAction`, and `unlinkAccountAction` in `src/viewmodels/actions/settings.actions.ts`.
- [x] Implement `seedDefaultAccessRolesAction`, `assignRoleAction`, and `revokeRoleAssignmentAction` in `src/viewmodels/actions/access-control.actions.ts`.
- [ ] Build `/settings` and `/admin/access-control` pages and presentational sections.
- [ ] Verify PBAC permission gating and settings mutations with unit and E2E tests.
