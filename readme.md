# Better Auth Use Case

A production-grade authentication reference application built with **TanStack Start**, **React 19**, **Vite 8**, **Nitro**, **Better Auth**, **Prisma v7**, **Tailwind CSS v4**, and **varlock**, structured around strict **MVVM** and **SOLID** boundaries.

Migrated to **TanStack Start** for fast, transparent Vite-based full-stack development without React Server Component boundary friction, this repository demonstrates complete authentication parity alongside enterprise workflows: granular Permission-Based Access Control (PBAC), multi-device session management, passwordless authentication (Magic Links & WebAuthn Passkeys), and multi-tenant organizations with member invitations.

## Architecture Overview

Every vertical slice flows through decoupled MVVM layers with Dependency Inversion (`ports/` vs `adapters/`), keeping ViewModels, schemas, and mappers unit-testable with `bun test` without booting PostgreSQL or a browser.

| Layer | Directory | Responsibility |
| --- | --- | --- |
| Models | `src/models/` | Immutable domain interfaces, Zod v4 validation schemas, route classifiers, and centralized PBAC permission definitions. |
| Service Ports | `src/services/ports/` | Narrow pure TypeScript interfaces (`AuthSessionReader`, `EmailService`, `PermissionService`, `RateLimiterService`) decoupled from SDKs. |
| Service Adapters | `src/services/adapters/` | Concrete Prisma v7 (`prisma.server.ts`), Better Auth server (`tanstackStartCookies()`) & client plugins, Console/Resend email adapters, and PBAC repository. |
| Guards & Middleware | `src/services/guards/`, `src/services/middleware/` | Strict server session guards (`requireAuthenticatedSession`), PBAC evaluators (`evaluatePermission`), OWASP headers, AI crawler blocking, and rate limiting. |
| ViewModels | `src/viewmodels/` | TanStack Start `createServerFn` actions (`actions/`) and loaders (`loaders/`), React 19 form hooks (`hooks/`), and pure mappers (`mappers/`). |
| Views & Design System | `src/views/`, `src/styles/` | Threads-inspired minimalist hairline UI primitives (`components/ui/`), layouts, domain components, and page sections. |
| Routes & Runtime | `src/routes/`, `src/router.tsx`, `src/start.ts` | Thin TanStack Router file-based routes, Better Auth catch-all handler (`/api/auth/$`), `/robots.txt` route, and global `createStart` middleware. |

## Feature Coverage

| Area | Capabilities | Key Routes |
| --- | --- | --- |
| Core Auth & Protection | Email/password sign up & sign in, signed cookie cache, strict server route guards, sign out | `/auth/sign-in`, `/auth/sign-up`, `/dashboard` |
| Verification & Recovery | Email verification on sign up/email change, resend verification, non-leaking forgot/reset password | `/auth/verify-email`, `/auth/forgot-password`, `/auth/reset-password` |
| Social OAuth & 2FA | GitHub & Google OAuth sign in, account linking/unlinking, OAuth error handling, TOTP enrollment, backup recovery codes | `/auth/error`, `/auth/two-factor`, `/settings` |
| Profile & Granular PBAC | Profile & password management, centralized permission codes (`profile:update`, `security:manage`, `access-control:manage`, etc.), `<PermissionGate>` | `/settings`, `/admin/access-control` |
| Sessions, Passwordless & Orgs | Active device/session inspection & revocation, Magic Link & WebAuthn Passkeys, multi-tenant organizations & invitations | `/settings/sessions`, `/organizations`, `/organizations/accept-invitation/$invitationId` |

## Prerequisites

- **Bun** `>= 1.3` (package manager, script runner, and unit test runner)
- **Node.js** `>= 22` (Nitro production server runtime)
- **PostgreSQL** (local instance or Neon PostgreSQL)

## Environment Setup (`varlock`)

Environment variables are schema-validated at build and runtime through `.env.schema` and `@varlock/vite-integration`.

1. Populate `.env.local` with your PostgreSQL `DATABASE_URL` and a 32+ character `BETTER_AUTH_SECRET` (see `.env.schema` for all optional OAuth and Resend keys).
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
bun run dev                                                  # Start TanStack Start dev server (Vite 8 + varlock)
bun run build                                                # Production client + SSR + Nitro build
bun run start                                                # Run production Nitro server (.output/server/index.mjs)
bun run lint                                                 # Run ESLint v9 flat config
bun run typecheck                                            # Run TypeScript strict typecheck
bun run format:check                                         # Verify Prettier formatting
bun test                                                     # Run Bun unit tests
```

## Architecture Specifications

All design decisions and build specifications live in [`docs/specs/`](docs/specs/) alongside the living roadmap in [`docs/scope/scope.md`](docs/scope/scope.md) and visual tokens in [`design.md`](design.md).
