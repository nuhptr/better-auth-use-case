# Better Auth Use Case

A production-grade authentication reference application built with **Next.js 16 (App Router)**, **React 19**, **Better Auth**, **Prisma v7**, **Tailwind CSS v4**, and **varlock**, structured around strict **MVVM** and **SOLID** boundaries.

Migrated from a legacy Auth.js v5 codebase, this repository demonstrates complete authentication feature parity alongside expanded enterprise workflows: granular Permission-Based Access Control (PBAC), multi-device session management, passwordless authentication (Magic Links & WebAuthn Passkeys), and multi-tenant organizations with member invitations.

## Architecture Overview

Every vertical slice flows through decoupled MVVM layers with Dependency Inversion (`ports/` vs `adapters/`), keeping ViewModels, schemas, and mappers unit-testable with `bun test` without booting PostgreSQL or a browser.

| Layer | Directory | Responsibility |
| --- | --- | --- |
| Models | `src/models/` | Immutable domain interfaces, Zod v4 validation schemas, route classifiers, and centralized PBAC permission definitions. |
| Service Ports | `src/services/ports/` | Narrow pure TypeScript interfaces (`AuthSessionReader`, `EmailService`, `PermissionService`) decoupled from SDKs. |
| Service Adapters | `src/services/adapters/` | Concrete Prisma v7 (`@prisma/adapter-pg`), Better Auth server/client plugins, Console/Resend email adapters, and PBAC repository. |
| Guards | `src/services/guards/` | Strict server session guards (`requireAuthenticatedSession`) and granular permission evaluators (`evaluatePermission`). |
| ViewModels | `src/viewmodels/` | React 19 Server Action controllers (`actions/`) and pure presentation/error/User-Agent mappers (`mappers/`). |
| Views & Design System | `src/views/`, `src/styles/` | Threads-inspired minimalist hairline UI primitives (`components/ui/`), layouts, domain components, and page sections. |
| App Router & Proxy | `src/app/`, `src/proxy.ts` | Thin Next.js 16 route binders, Better Auth catch-all handler (`/api/auth/[...all]`), and optimistic cookie proxy guard. |

## Feature Coverage

| Area | Capabilities | Key Routes |
| --- | --- | --- |
| Core Auth & Protection | Email/password sign up & sign in, signed cookie cache, optimistic `proxy.ts` guard, strict server layout guards, sign out | `/auth/sign-in`, `/auth/sign-up`, `/dashboard` |
| Verification & Recovery | Email verification on sign up/email change, resend verification, non-leaking forgot/reset password | `/auth/verify-email`, `/auth/forgot-password`, `/auth/reset-password` |
| Social OAuth & 2FA | GitHub & Google OAuth sign in, account linking/unlinking, OAuth error handling, TOTP enrollment, backup recovery codes | `/auth/error`, `/auth/two-factor`, `/settings` |
| Profile & Granular PBAC | Profile & password management, centralized permission codes (`profile:update`, `security:manage`, `access-control:manage`, etc.), `<PermissionGate>` | `/settings`, `/admin/access-control` |
| Sessions, Passwordless & Orgs | Active device/session inspection & revocation, Magic Link & WebAuthn Passkeys, multi-tenant organizations & invitations | `/settings/sessions`, `/organizations`, `/organizations/accept-invitation/[invitationId]` |

## Prerequisites

- **Bun** `>= 1.3` (package manager, script runner, and unit test runner)
- **Node.js** `>= 22` (Next.js 16 server runtime)
- **PostgreSQL** (local instance or Neon PostgreSQL)

## Environment Setup (`varlock`)

Environment variables are schema-validated at build and runtime through `.env.schema` and `@varlock/nextjs-integration`.

1. Copy `.env.example` to `.env.local` (or populate `.env.local` with your PostgreSQL `DATABASE_URL` and a 32+ character `BETTER_AUTH_SECRET`).
2. Validate your configuration (secrets are automatically masked):

```bash
bunx varlock load
```

3. Regenerate TypeScript environment declarations (`src/env.d.ts`) whenever `.env.schema` changes:

```bash
bunx varlock codegen
```

## Commands

```bash
bun install                                                  # Install dependencies (writes bun.lock)
bun run db:generate                                          # Generate Prisma v7 client into src/generated/prisma
bunx varlock run -- bunx prisma migrate dev --name init      # Apply initial PostgreSQL schema migration
bun run dev                                                  # Start Next.js 16 dev server (Turbopack + varlock)
bun run build                                                # Production build
bun run lint                                                 # Run ESLint v9 flat config
bun run typecheck                                            # Run TypeScript strict typecheck
bun run format:check                                         # Verify Prettier formatting
bun test                                                     # Run Bun unit tests
```

## Architecture Specifications

All design decisions and build specifications live in [`docs/specs/`](docs/specs/) alongside the living roadmap in [`docs/scope/scope.md`](docs/scope/scope.md) and visual tokens in [`design.md`](design.md).
