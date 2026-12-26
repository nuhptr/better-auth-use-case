# agents.md — Better Auth Use Case

## Overview

Full authentication reference application built with **TanStack Start**, **React 19**, **Vite 8**, **Nitro**, **Better Auth**, **Prisma v7**, **Tailwind CSS v4**, and **varlock** using **MVVM** and **SOLID** principles.

- **Scope & roadmap**: [docs/scope/scope.md](docs/scope/scope.md)
- **Build approach**: Tracer Bullet (vertical slices built end to end through every layer, working)
- **Workflow tier**: GA (`/develop` → `/check verify` → `/test` → `/check review` → `/document`)

## Architecture (`src/` MVVM + SOLID)

- **`src/models/`**: Immutable domain interfaces, Zod v4 validation schemas, and centralized granular PBAC permission definitions.
- **`src/services/ports/`**: Pure TypeScript interfaces (`AuthSessionReader`, `EmailService`, `PermissionService`, `RateLimiterService`) safe for `bun test`.
- **`src/services/adapters/`**: Concrete SDK adapters (`prisma.server.ts`, `better-auth.ts` with `tanstackStartCookies()`, `auth-client.ts`, `two-factor.ts`, Resend & Console email adapters, PBAC repository).
- **`src/services/middleware/`**: Global TanStack Start request middleware (`security.ts`) registered in `src/start.ts` for OWASP HTTP headers, AI crawler blocking, and auth rate limiting.
- **`src/viewmodels/`**: TanStack Start `createServerFn` controllers (`actions/`), server route data loaders (`loaders/`), TanStack Query hooks (`queries/`), React 19 `useServerFormAction` hook (`hooks/`), and pure presentation mappers (`mappers/`).
- **`src/views/`**: Shared shell layouts (`layouts/`), accessible `devl.dev` / Base UI (`@base-ui/react` + CVA) hairline UI primitives (`components/ui/`, configured via `components.json` `@devl` & `@coss` registries), domain components (`components/`), and composed sections (`sections/`).
- **`src/styles/`**: Tailwind CSS v4 `@theme` design tokens (`globals.css`).
- **`src/routes/`**: Thin TanStack Router file-based routes, Better Auth catch-all handler (`/api/auth/$`), and `/robots.txt` route.
- **`tests/`**: Unit test suites (`models/`, `viewmodels/`) separated cleanly from `src/`.

### Path Aliases (`tsconfig.json` & `vite.config.ts`)

`@models/*`, `@services/*`, `@viewmodels/*`, `@views/*`, and `@styles/*` map to `./src/<dir>/*` (resolved natively via Vite 8 `resolve.tsconfigPaths: true`).

### Key Cross-Cutting Decisions

- **Access control**: Granular Permission-Based Access Control (PBAC) via centralized permission codes instead of hardcoded `ADMIN`/`USER` role checks.
- **Environment configuration**: Validated via `varlock` (`.env.schema`, `@varlock/vite-integration`, `bunfig.toml` with `env = false`); always read via `import { ENV } from "varlock/env"`.
- **Import protection**: Server-only adapters use `.server.ts` naming (`prisma.server.ts`); isomorphic client-callable adapters avoid `.client.ts` naming so SSR imports remain clean.
- **Design direction**: Threads-inspired minimalist aesthetic with crisp thin hairline strokes (`border-hairline`), generous whitespace, and WCAG keyboard/focus/ARIA accessibility.

## Coding Standards

- **Package manager**: Always use `bun` (`bun install`, `bun add`, `bun run`, `bunx`). Commit `bun.lock`.
- **Naming**: Never use single-character or abbreviated variable/parameter names (write full descriptive names such as `requestContext`, `sessionError`, `verificationToken`).
- **File Modularity (`<= 100` Lines Target, `< 120` Ceiling)**: Keep hand-written source files compact (`<= 100` lines target, `< 120` lines hard ceiling) by decomposing large sections, actions, or services into cohesive single-responsibility modules.
- **Documentation**: Document functions, methods, classes, interfaces, and handlers with `/** ... */` JSDoc use-case comments.
- **SOLID by default**: Enforce SRP, OCP, LSP, ISP, and DIP across all modules; inject dependencies via interfaces rather than coupling ViewModels/services to concrete adapters.
- **Security Hardening & Anti-AI Defenses**:
  - Enforce dual-layer rate limiting (`src/services/middleware/security.ts` `SlidingWindowRateLimiter` + Better Auth `rateLimit.customRules`), AI crawler blocking (`isBlockedAutomatedCrawler` + `src/routes/robots[.]txt.ts`), `haveIBeenPwned()`, explicit `trustedOrigins`, and OWASP HTTP security headers in `security.ts`.
  - Enforce server-side PBAC (`evaluatePermission`), resource ownership (IDOR prevention), and `requireStrictAuthenticatedSession()` (`disableCookieCache: true`) before querying/mutating sensitive data.
  - Never serialize plaintext session tokens or raw DB/runtime errors to client components; always escape email HTML (`escapeHtml`, `sanitizeEmailLinkUrl`) and sanitize redirect URLs (`sanitizeCallbackUrl`).
  - Run `bun run security:audit` (`bun audit`) to monitor supply-chain advisories.
- **Formatting**: Format with Prettier using root `.prettierrc` and `.prettierignore`.
- **Repo naming**: Keep `readme.md` and `agents.md` lowercase; avoid numeric folder prefixes and deep wrapper directories.
- **Git**: Follow Conventional Commits v1.0.0 with `Co-authored-by: Gemini <gemini@google.com>` and short-lived branches from `main`/`master` (`feature/*`, `fix/*`, `docs/*`, `chore/*`).

## Commands

```bash
bun install                                     # Install dependencies (writes bun.lock)
bun run dev                                     # Start TanStack Start Vite dev server on :3000
bun run build                                   # Production client + SSR + Nitro build (.output/)
bun run start                                   # Run production Nitro server (.output/server/index.mjs)
bun run lint                                    # Run ESLint v9 flat config
bun run typecheck                               # Run TypeScript strict typecheck
bun run format:check                            # Check Prettier formatting
bun test                                        # Run Bun unit tests
bun run db:generate                             # Generate Prisma v7 client into src/generated/prisma
bunx varlock load                               # Validate .env.local against .env.schema (masked)
bunx varlock codegen                            # Regenerate src/env.d.ts from .env.schema
```

## Context Files

- [docs/scope/scope.md](docs/scope/scope.md) (living feature scope, phasing, and build status)
