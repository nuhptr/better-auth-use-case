# 0001. MVVM Architecture and Better Auth Foundation

**Date**: 2026-12-21
**Status**: Accepted

## Summary

This decision establishes the upgraded technology stack and MVVM (Model, View, ViewModel) layered monolith architecture for Better Auth Use Case. We are migrating the existing Next.js 14 and Auth.js v5 codebase to Next.js 16, React 19, Tailwind CSS v4, Prisma v7, Better Auth, and `varlock` inside a `src/` MVVM folder structure. Keeping a single deployable monolith with strict dependency inversion gives every vertical slice a predictable home while keeping operational complexity low.

## Context

The repository currently runs on Next.js 14, React 18, Tailwind CSS v3, Prisma v5, and Auth.js v5 beta, with authentication logic spread across root configuration files (`auth.ts`, `auth.config.ts`, `middleware.ts`), `app/data/` helpers, and `components/auth/`. Auth.js has joined the Better Auth ecosystem, where Better Auth is now the recommended engine for new work and migrations.

The project aims to serve as a production grade authentication reference covering full feature parity (email and password, OAuth, email verification, password reset, two factor authentication, profile settings) plus expanded capabilities (granular permission based access control, session and device management, passwordless sign in, and multi tenant organizations). Without a unified stack upgrade and clear architectural boundaries upfront, each feature slice would mix framework plumbing, database queries, validation, and UI state, making testing and later slices brittle.

Constraints shaping this decision include using `bun` as the package manager and test runner, enforcing SOLID principles and full descriptive variable names across all modules, validating environment secrets through `varlock` before runtime use, and delivering a Threads inspired minimalist UI with thin hairline strokes and keyboard accessibility.

## Options considered

### Option 1: Upgraded Layered Monolith with `src/` MVVM, Next.js 16, Tailwind CSS v4, Prisma v7, Better Auth, and `devl.dev`

A single Next.js 16 App Router application using `src/` MVVM directories (`src/models`, `src/services`, `src/viewmodels`, `src/views`, `src/styles`, `src/app`), React 19 native `useActionState` with Zod v4, Tailwind CSS v4 with `devl.dev` (coss ui / Base UI) components, PostgreSQL with Prisma v7 and `@better-auth/prisma-adapter`, Resend behind an injected `EmailService`, `varlock` environment validation, and `bun test` plus Playwright.

**Pros**:
- Lowest migration friction from the existing PostgreSQL and Prisma setup while gaining Better Auth's typed plugin ecosystem (two factor, organizations, magic link, passkeys, access control) (basis: existing `prisma/schema.prisma`, Better Auth Docs).
- Strict MVVM and Dependency Inversion boundaries keep ViewModels testable with `bun test` without booting a database or browser (basis: project `agents.md` SOLID standard).
- Native React 19 `useActionState` and `devl.dev` components reduce third party form and UI boilerplate while aligning with Tailwind CSS v4 (basis: Tailwind CSS v4 Docs, devl.dev).

**Cons**:
- Moving `app/` into `src/app/` and upgrading Next.js 14 to 16, Tailwind CSS v3 to v4, and Prisma v5 to v7 introduces breaking configuration changes (`proxy.ts`, `@tailwindcss/postcss`, `@theme`, Prisma v7 client setup) that must be resolved during the foundation scaffold.
- `bun test` has a narrower React Testing Library ecosystem than Vitest, requiring Playwright to carry full DOM and cookie flow verification.

### Option 2: Rewrite on Next.js 16 with Drizzle ORM and Custom Headless UI

A Next.js 16 monolith replacing Prisma with Drizzle ORM and building custom Tailwind CSS v4 primitives without a component registry.

**Pros**:
- Thin SQL first query layer with minimal cold start overhead.
- Zero external UI component registry dependencies.

**Cons**:
- Discards the existing Prisma schema and workflow, adding unnecessary rewrite cost to every auth slice.
- Custom dialog, select, and dropdown primitives carry significant keyboard and ARIA accessibility maintenance risk.

### Option 3: Incremental Upgrade Keeping Auth.js v5 and Root Flat Folders

Upgrade Next.js and Tailwind CSS in place while keeping Auth.js v5 and the existing root `app/` and `components/` layout.

**Pros**:
- Minimal upfront directory churn and fewer immediate breaking changes.

**Cons**:
- Does not achieve the core migration goal to Better Auth or its built in plugins (organizations, passkeys, session revocation).
- Preserves tight coupling between UI components, server actions, and Prisma calls, violating MVVM and SOLID boundaries.

## Decision

**Chosen option**: Option 1: Upgraded Layered Monolith with `src/` MVVM, Next.js 16, Tailwind CSS v4, Prisma v7, Better Auth, and `devl.dev`.

We standardize on a single Next.js 16 layered monolith organized under `src/` MVVM directories, powered by Better Auth with Prisma v7 on PostgreSQL, Tailwind CSS v4 with `devl.dev` primitives, React 19 `useActionState` with Zod v4, `varlock` secret validation, and `bun test` plus Playwright.

## Rationale

A single layered monolith fits a reference application and small team far better than splitting services (basis: monolith first practice). Keeping PostgreSQL and upgrading to Prisma v7 with `@better-auth/prisma-adapter` preserves the existing relational model and lets Better Auth generate and maintain auth tables cleanly (basis: existing `prisma/schema.prisma`, Better Auth Docs).

Organizing code into `src/models/`, `src/services/`, `src/viewmodels/`, `src/views/`, `src/styles/`, and `src/app/` enforces clear MVVM separation and Dependency Inversion: ViewModels and Server Actions depend on narrow service interfaces (`AuthService`, `EmailService`, `PermissionService`) rather than concrete SDKs, making every vertical Tracer Bullet slice independently testable (basis: project `agents.md`, SOLID principles).

Pairing React 19 `useActionState` with Zod v4 and Better Auth's `nextCookies()` plugin keeps credential and settings forms server driven with minimal client bundle size, while signed cookie caching plus optimistic route checks in `proxy.ts` and strict server session checks in protected layouts balance fast navigation with instant session revocation (basis: Next.js Docs, Better Auth Docs).

## Proposed stack

| Layer | Choice | Reason |
|---|---|---|
| Runtime & Package Manager | Bun (`bun`, `bun.lock`) for installs, scripts, and unit tests; Node.js for Next.js 16 server (`next dev`, `next start`) | Fast installs and native unit testing with Bun while keeping `pg`, Prisma v7, and `varlock` on Node.js runtime (basis: `agents.md`). |
| Language | TypeScript 5 (`strict: true`) | End to end type safety across Models, ViewModels, Services, and Prisma queries. |
| Framework | Next.js 16 (App Router, Turbopack) + React 19 | Latest LTS React and Next.js platform supporting native `useActionState`, Server Actions, and `src/proxy.ts` route guarding (basis: Next.js Docs). |
| Architecture Pattern | Layered Monolith with `src/` MVVM + SOLID | Clean boundaries (`@models/*`, `@services/*`, `@viewmodels/*`, `@views/*`, `@styles/*`) with `ports/` vs `adapters/` and thin `src/app/` route binders. |
| Styling & UI Primitives | Tailwind CSS v4 (`@tailwindcss/postcss`, `@theme`) + `devl.dev` (`coss ui` / Base UI) | CSS first tokens, zero legacy JS Tailwind config, and accessible primitives styled with Threads inspired thin hairline strokes (basis: Tailwind CSS v4 Docs, devl.dev). |
| Primary DB & ORM | PostgreSQL + Prisma v7 (`@prisma/adapter-pg`, `pg`, `prisma.config.ts`) + `@better-auth/prisma-adapter` | Relational ACID guarantees with explicit driver adapter, generated client in `src/generated/prisma`, and native Better Auth support (basis: Better Auth Docs). |
| Authentication & Sessions | Better Auth (`better-auth` v1.x) | Unified auth engine with DB sessions, 5 minute signed cookie cache (`disableCookieCache: true` on security sensitive actions), `nextCookies()` as last plugin, and typed plugins (basis: Better Auth Docs). |
| Forms & Validation | React 19 `useActionState` + Zod v4 | Native progressive enhancement and shared schema validation between Models and ViewModels, with `redirect()` outside `try/catch` and `revalidatePath()` after auth mutations. |
| Transactional Email | Resend behind an injected `EmailService` port (plus console adapter selected via `EMAIL_PROVIDER`) | Reuses existing Resend integration while allowing offline local development and unit testing without live API keys. |
| Environment & Secrets | `varlock` (`@varlock/nextjs-integration`, `.env.schema`) | Schema validated, `@sensitive` marked env keys (`DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `EMAIL_PROVIDER`, `RESEND_API_KEY`, `EMAIL_FROM`, OAuth credentials) before runtime reads (basis: Varlock Docs, `agents.md`). |
| Linting & Formatting | ESLint v9 flat config (`eslint.config.mjs` with `eslint-config-next`) + Prettier (`.prettierrc`) | Replaces `next lint` removed in Next.js 16 with consistent flat lint and formatting rules. |
| Testing | `bun test` (unit & ViewModel) + Playwright (end to end) | Zero extra unit runner dependency paired with real browser verification of cookies, redirects, and accessibility. |

### Target `src/` MVVM Boundaries

```text
src/
├── proxy.ts           # Next.js 16 route guard (matcher excludes /api/auth/* and static assets)
├── generated/prisma/  # Prisma v7 generated client output (gitignored)
├── models/            # Domain interfaces, permission definitions, and Zod v4 schemas
├── services/
│   ├── ports/         # Pure TypeScript interfaces (EmailService, AuthService) safe for bun test
│   └── adapters/      # Concrete SDKs (prisma.client.ts, better-auth.ts, resend.email.ts, console.email.ts)
├── viewmodels/
│   ├── actions/       # "use server" Server Action controllers (calling services, revalidatePath)
│   ├── hooks/         # "use client" React 19 useActionState / Better Auth client hooks
│   └── mappers/       # Pure TypeScript presentation mappers (unit tested via bun test)
├── views/
│   ├── layouts/       # Shared shell layouts and navigation frames
│   ├── components/    # devl.dev UI primitives (ui/) and domain presentational components
│   └── sections/      # Composed auth and settings sections
├── styles/            # Tailwind CSS v4 globals.css with @theme tokens (Threads inspired hairline strokes)
└── app/               # Thin Next.js 16 App Router pages and API handler (/api/auth/[...all]/route.ts)
```

Path aliases in `tsconfig.json` (no deprecated `baseUrl`): `@models/*`, `@services/*`, `@viewmodels/*`, `@views/*`, and `@styles/*` mapped to `./src/<dir>/*` (avoiding an overlapping `@/*` catchall).

### Cutover and Smoke Check Boundary

- **Legacy retirement in Feature 1:** Because Next.js ignores `src/app/` while a root `app/` exists (and conflicts if both `middleware.ts` and `src/proxy.ts` exist), Feature 1 retires legacy root `app/`, `auth.ts`, `auth.config.ts`, `middleware.ts`, `routes.ts`, `components/`, and `lib/` in a clean cutover on a feature branch (git history preserves the legacy reference).
- **Feature 1 smoke check:** Confirm `/api/auth/ok` responds cleanly, the minimalist root page renders under `src/app/`, `bun run build` and `bun run lint` pass, and `bun test` passes on a ViewModel/mapper unit test before Spec 0002 applies the full database migration.

## Consequences

**Positive**:
- Every auth slice shares one consistent MVVM structure, making ViewModel and service logic unit testable with `bun test` and easy to review.
- Upgrading to Next.js 16, React 19, Tailwind CSS v4, Prisma v7, and Better Auth removes legacy beta dependencies and unlocks built in plugins for all planned Slice 2 through Slice 5 features.
- `varlock` catches missing or malformed secrets at startup instead of failing mid request.

**Negative / tradeoffs**:
- Foundation scaffolding requires a deliberate one time migration of `package.json`, `tsconfig.json`, `postcss.config.*`, `components.json`, and `src/` directory layout before Slice 1 begins.
- Legacy NextAuth v5 files (`auth.ts`, `auth.config.ts`, `middleware.ts`, `app/`) must be retired cleanly once Slice 1 proves the new Better Auth thread so dead code does not confuse future edits.
- Relying on React 19 `useActionState` means client heavy interactive flows (such as passkey browser WebAuthn prompts in Slice 5) will still call the Better Auth browser client inside a dedicated client ViewModel hook rather than a pure Server Action.

**Neutral**:
- Existing `README.md` should be renamed to lowercase `readme.md` using `git mv` once the workspace is reopened in the renamed folder.
- Database migrations will be designed and executed in Spec 0002 (Feature 3: Identity and authorization data model) rather than bundled into this stack decision.

## Follow-up

- [ ] Agent Skills and MCP discovery declined by engineer for this stack (Next.js 16, Tailwind CSS v4, Better Auth, Prisma v7, `varlock`, Playwright, `devl.dev`); record `Declined:` in `agents.md` during `/audit` or `/sync` so later stages do not re offer them.
- [ ] Reopen the renamed `/Users/mac/Documents/coding/next/better-auth-use-case` workspace in the IDE before running `/develop mvvm architecture and auth foundation` so shell commands (`bun install`, `bun run build`, `git mv`) run in the active directory.
- [ ] Rename `README.md` to lowercase `readme.md` via `git mv` during foundation setup.

## References

**Project sources**:
- `agents.md` (MVVM, SOLID, Bun, `varlock`, naming, and GA workflow conventions)
- `docs/scope/scope.md` (Tracer Bullet build approach, GA workflow tier, Feature 1 through Feature 14 roadmap)
- `prisma/schema.prisma` (existing PostgreSQL relational schema baseline)

**Practices & standards**:
- Monolith first architecture (single deployable layered monolith before service extraction)
- MVVM and SOLID (Dependency Inversion for injectable auth, email, and permission services)

**Links**:
- Next.js Docs: https://nextjs.org/docs
- Tailwind CSS v4 Docs: https://tailwindcss.com/docs
- Better Auth Docs: https://www.better-auth.com/docs
- Varlock Docs: https://varlock.dev/
- devl.dev Components: https://devl.dev
