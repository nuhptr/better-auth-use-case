# agents.md — Better Auth Use Case

## Overview

Full authentication reference application in Next.js migrating from a legacy Auth.js (NextAuth v5) + Prisma codebase to **Better Auth** using **MVVM** and **SOLID** principles.

- **Scope & roadmap**: [docs/scope/scope.md](docs/scope/scope.md)
- **Build approach**: Tracer Bullet (vertical slices built end to end through every layer, working)
- **Workflow tier**: GA (`/develop` → `/check verify` → `/test` → `/check review` → `/document`)

## Architecture (`src/` MVVM + SOLID)

- **`src/models/`**: Immutable domain interfaces, Zod v4 validation schemas, and centralized granular PBAC permission definitions.
- **`src/services/ports/`**: Pure TypeScript interfaces (`AuthSessionReader`, `EmailService`, `PermissionService`, etc.) safe for `bun test`.
- **`src/services/adapters/`**: Concrete SDK adapters (Prisma v7 `@prisma/adapter-pg`, Better Auth server + client, Resend & Console email adapters, PBAC repository).
- **`src/viewmodels/`**: Server Action controllers (`actions/`), React 19 `useActionState` / client hooks (`hooks/`), and pure presentation mappers (`mappers/`).
- **`src/views/`**: Shared shell layouts (`layouts/`), accessible Threads-inspired hairline UI primitives (`components/ui/`), domain components (`components/`), and composed sections (`sections/`).
- **`src/styles/`**: Tailwind CSS v4 `@theme` design tokens (`globals.css`).
- **`src/proxy.ts`**: Next.js 16 network boundary route guard (matcher excludes `/api/auth/*` and static assets).
- **`src/app/`**: Thin Next.js 16 App Router pages and Better Auth catch-all handler (`/api/auth/[...all]/route.ts`).

### Path Aliases (`tsconfig.json`)

`@models/*`, `@services/*`, `@viewmodels/*`, `@views/*`, and `@styles/*` map to `./src/<dir>/*`.

### Key Cross-Cutting Decisions

- **Access control**: Granular Permission-Based Access Control (PBAC) via centralized permission codes instead of hardcoded `ADMIN`/`USER` role checks.
- **Environment configuration**: Validated via `varlock` (`.env.schema`, `@varlock/nextjs-integration`, `bunfig.toml` with `env = false`); always read via `import { ENV } from "varlock/env"`.
- **Design direction**: Threads-inspired minimalist aesthetic with crisp thin hairline strokes (`border-hairline`), generous whitespace, and WCAG keyboard/focus/ARIA accessibility.
- **Agent Skills**: Declined external marketplace stack skills for this repo (Next.js 16, Tailwind CSS v4, Better Auth, Prisma v7, `varlock`, Playwright, `devl.dev`).

## Coding Standards

- **Package manager**: Always use `bun` (`bun install`, `bun add`, `bun run`, `bunx`). Commit `bun.lock`.
- **Naming**: Never use single-character or abbreviated variable/parameter names (write full descriptive names such as `requestContext`, `sessionError`, `verificationToken`).
- **File Modularity (`<= 100` Lines Target, `< 120` Ceiling)**: Keep hand-written source files compact (`<= 100` lines target, `< 120` lines hard ceiling) by decomposing large sections, actions, or services into cohesive single-responsibility modules.
- **Documentation**: Document functions, methods, classes, interfaces, and handlers with `/** ... */` JSDoc use-case comments.
- **SOLID by default**: Enforce SRP, OCP, LSP, ISP, and DIP across all modules; inject dependencies via interfaces rather than coupling ViewModels/services to concrete adapters.
- **Security Hardening & Anti-AI Defenses**:
  - Enforce dual-layer rate limiting (`src/proxy.ts` `SlidingWindowRateLimiter` + Better Auth `rateLimit.customRules`), AI crawler blocking (`isBlockedAutomatedCrawler` + `src/app/robots.ts`), `haveIBeenPwned()`, explicit `trustedOrigins`, and OWASP HTTP security headers in `next.config.ts`.
  - Enforce server-side PBAC (`evaluatePermission`), resource ownership (IDOR prevention), and `requireStrictAuthenticatedSession()` (`disableCookieCache: true`) before querying/mutating sensitive data.
  - Never serialize plaintext session tokens or raw DB/runtime errors to client components; always escape email HTML (`escapeHtml`, `sanitizeEmailLinkUrl`) and sanitize redirect URLs (`sanitizeCallbackUrl`).
  - Run `bun run security:audit` (`bun audit`) to monitor supply-chain advisories.
- **Formatting**: Format with Prettier using root `.prettierrc` and `.prettierignore`.
- **Repo naming**: Keep `readme.md` and `agents.md` lowercase; avoid numeric folder prefixes and deep wrapper directories.
- **Git**: Follow Conventional Commits v1.0.0 with `Co-authored-by: Gemini <gemini@google.com>` and short-lived branches from `main` (`feature/*`, `fix/*`, `docs/*`, `chore/*`).

## Commands

```bash
bun install                                     # Install dependencies (writes bun.lock)
bun run dev                                     # Start Next.js 16 dev server (Turbopack + varlock)
bun run build                                   # Production build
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

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
