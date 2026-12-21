# 0002. Identity and Authorization Data Model

**Date**: 2026-12-21
**Status**: Accepted

## Summary

This specification defines the complete PostgreSQL and Prisma v7 relational schema for Better Auth Use Case, covering Better Auth core identity tables, Two-Factor Authentication (TOTP and backup codes), WebAuthn Passkeys, multi-tenant Organizations (members and invitations), and a dedicated Granular Permission-Based Access Control (PBAC) model. It also establishes the Prisma v7 migration strategy and the aligned Better Auth server and client plugin configuration.

## Context

Feature 1 established a minimal baseline Prisma v7 schema (`User`, `Session`, `Account`, `Verification`) to verify PostgreSQL connectivity and the Better Auth catch-all handler. Subsequent vertical slices require persistent storage for:

- Email verification, password reset, and magic link tokens (`Verification`).
- Two-factor TOTP secrets and encrypted backup codes (`TwoFactor`, `User.twoFactorEnabled`).
- WebAuthn passkey credentials and replay counters (`Passkey`).
- Multi-tenant organizations, memberships, invitations, and active organization session tracking (`Organization`, `Member`, `Invitation`, `Session.activeOrganizationId`).
- Granular permission-based access control without hardcoded `ADMIN` or `USER` role checks (`Permission`, `AccessRole`, `AccessRolePermission`, `UserAccessRole`).

## Decision

We model all identity, authentication plugin, and granular PBAC entities inside a single PostgreSQL schema managed by Prisma v7 (`prisma/schema.prisma`) with generated TypeScript client output at `src/generated/prisma`.

### Schema Architecture

#### 1. Better Auth Core Models

| Model | Table (`@@map`) | Purpose & Key Constraints |
|---|---|---|
| `User` | `user` | Primary identity record (`email @unique`, `emailVerified`, `twoFactorEnabled`). Cascades deletes to sessions, accounts, two-factor records, passkeys, memberships, invitations, and PBAC assignments. |
| `Session` | `session` | Database-backed sessions (`token @unique`, `expiresAt`, `ipAddress`, `userAgent`, `activeOrganizationId`). Indexed on `userId` and `activeOrganizationId`. |
| `Account` | `account` | Credential password hashes and linked OAuth provider accounts (`providerId`, `accountId`, tokens). Indexed on `userId` and `[providerId, accountId]`. |
| `Verification` | `verification` | Single-use tokens for email verification, password reset, and magic links. Indexed on `identifier`. |

#### 2. Security & Passwordless Plugin Models

| Model | Table (`@@map`) | Purpose & Key Constraints |
|---|---|---|
| `TwoFactor` | `twoFactor` | Stores TOTP `secret` and `backupCodes` linked to `User` with `onDelete: Cascade`. Indexed on `secret` and `userId`. |
| `Passkey` | `passkey` | Stores WebAuthn public keys (`credentialID @unique`, `counter`, `deviceType`, `backedUp`, `transports`, `aaguid`) linked to `User` with `onDelete: Cascade`. Indexed on `userId`. |

#### 3. Multi-Tenant Organization Models

| Model | Table (`@@map`) | Purpose & Key Constraints |
|---|---|---|
| `Organization` | `organization` | Tenant workspace (`slug @unique`, `name`, `logo`, `metadata`). Cascades deletes to members, invitations, and organization-scoped PBAC assignments. |
| `Member` | `member` | Organization membership join table (`@@unique([organizationId, userId])`, `role`). Indexed on `userId`. |
| `Invitation` | `invitation` | Pending, accepted, or canceled organization invitations (`email`, `role`, `status`, `expiresAt`, `inviterId`). Indexed on `organizationId`, `email`, and `inviterId`. |

#### 4. Granular PBAC Models

| Model | Table (`@@map`) | Purpose & Key Constraints |
|---|---|---|
| `Permission` | `permission` | Atomic capability definition (`code @unique`, `description`), aligned with `PERMISSION_CODES` in `src/models/permission.model.ts`. |
| `AccessRole` | `access_role` | Named grouping of permissions (`name @unique`, `description`). |
| `AccessRolePermission` | `access_role_permission` | Many-to-many join between `AccessRole` and `Permission` (`@@unique([roleId, permissionId])`). |
| `UserAccessRole` | `user_access_role` | Assigns an `AccessRole` to a `User`, optionally scoped to an `Organization` (`organizationId String?`). Indexed on `userId`, `roleId`, `organizationId`, and `[userId, organizationId]`. |

### Granular PBAC Catalog & Baseline Fallback

All authorization checks evaluate centralized permission codes defined in `src/models/permission.model.ts` through the `PermissionService` port (`src/services/ports/permission.port.ts`):

- **Profile**: `profile:read`, `profile:update`
- **Security**: `security:manage`, `sessions:manage`
- **Access Control**: `access-control:read`, `access-control:manage`
- **Organizations**: `organization:create`, `organization:read`, `organization:members:invite`, `organization:members:manage`

When a newly authenticated user has no explicit `UserAccessRole` rows in PostgreSQL yet, `PrismaPermissionAdapter` falls back to `DEFAULT_AUTHENTICATED_PERMISSIONS` (`profile:read`, `profile:update`, `security:manage`, `sessions:manage`, `organization:create`, `organization:read`). This ensures every authenticated user receives baseline self-service capabilities without introducing hardcoded role checks.

### Better Auth Server & Client Plugin Alignment

- **Server (`src/services/adapters/better-auth.ts`)**: Enables `emailAndPassword` (with `requireEmailVerification: true` and `sendResetPassword`), `emailVerification` (`sendOnSignUp: true`, `autoSignInAfterVerification: true`), conditional GitHub and Google `socialProviders` from `varlock` `ENV`, `account.accountLinking` for trusted providers, and plugins `twoFactor`, `magicLink`, `passkey`, `organization`, with `nextCookies()` registered last. All outbound emails dispatch through `createEmailService()`.
- **Client (`src/services/adapters/better-auth.client.ts`)**: Configures `createAuthClient` from `better-auth/react` with `twoFactorClient`, `magicLinkClient`, `passkeyClient`, and `organizationClient`.

## Migration Strategy

Prisma v7 separates runtime driver adapter configuration (`src/services/adapters/prisma.client.ts`) from CLI migration configuration (`prisma.config.ts`).

1. **Schema generation**: Run `bun run db:generate` (`prisma generate`) after every edit to `prisma/schema.prisma` to refresh the typed client in `src/generated/prisma`.
2. **Development migrations**: Apply schema changes to a running PostgreSQL instance with:
   ```bash
   bunx prisma migrate dev --name identity_and_authorization_model
   ```
3. **Production / CI deployment**: Apply committed SQL migrations deterministically with:
   ```bash
   bunx prisma migrate deploy
   ```
4. **Verification**: Run `bun run typecheck`, `bun run lint`, and `bun test` after regenerating the Prisma client to confirm all adapters and ports compile cleanly against the updated schema.
