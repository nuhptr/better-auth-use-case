# 0004. Core Email/Password Authentication and Route Protection

**Date**: 2026-12-21
**Status**: Accepted

## Summary

This specification defines Slice 1 (Feature 5): the end-to-end email and password sign-up, sign-in, sign-out, and two-layer route protection flow built across Models, Services, ViewModels, and Views using Better Auth, Next.js 16 `proxy.ts`, React 19 `useActionState`, and Zod v4.

## Context

With the MVVM foundation (`0001`), PostgreSQL/Prisma v7 data model (`0002`), and minimalist hairline UI primitives (`0003`) in place, Slice 1 delivers the first vertical tracer-bullet slice: users must be able to register with email and password, sign in, access protected dashboard views, be redirected cleanly when unauthenticated, and sign out without losing keyboard accessibility or type safety.

## Decision

### 1. Domain Contracts and Validation (`src/models/`)

- **`src/models/auth-forms.model.ts`**: Centralizes the shared `AuthActionState` contract (`status`, `message`, `fieldErrors`, `requiresVerification`, `emailHint`), `INITIAL_AUTH_ACTION_STATE`, `extractFieldErrors`, and Zod v4 schemas (`signUpSchema`, `signInSchema`).
- **`src/models/routes.model.ts`**: Centralizes `PUBLIC_ROUTES`, `AUTH_ROUTES`, `PROTECTED_ROUTE_PREFIXES` (`/dashboard`, `/settings`, `/organizations`, `/admin`), `DEFAULT_SIGN_IN_REDIRECT` (`/dashboard`), `SIGN_IN_PATH` (`/auth/sign-in`), `TWO_FACTOR_PATH` (`/auth/two-factor`), and pure helpers `isProtectedPath`, `isAuthRoutePath`, and `sanitizeCallbackUrl` (preventing open redirects and auth-route redirect loops).

### 2. Two-Layer Route Protection

1. **Optimistic Network Boundary (`src/proxy.ts`)**: Uses `getSessionCookie(httpRequest)` from `better-auth/cookies` at the Next.js 16 proxy boundary. Unauthenticated requests to `PROTECTED_ROUTE_PREFIXES` redirect to `/auth/sign-in?callbackUrl=<encoded>`. Authenticated requests to `/auth/sign-in` or `/auth/sign-up` redirect to `/dashboard`. `/api/auth/*` and static assets remain excluded via `config.matcher`.
2. **Authoritative Server Guard (`src/services/guards/session.guard.ts`)**: Exposes `getOptionalSession` and `requireAuthenticatedSession` backed by the `AuthSessionReader` port (`betterAuthSessionReader` by default). Every protected Server Component verifies the session against PostgreSQL rather than trusting cookie presence alone.

### 3. Server Action ViewModels and Error Mapping

- **`src/viewmodels/mappers/auth-error.mapper.ts`**: Pure `mapAuthErrorMessage` normalizes Better Auth `APIError` codes (`EMAIL_NOT_VERIFIED`, `INVALID_EMAIL_OR_PASSWORD`, `USER_ALREADY_EXISTS`, etc.) into user-safe messages and `requiresVerification` flags.
- **`src/viewmodels/actions/auth.actions.ts`**: Implements `signUpWithEmailAction`, `signInWithEmailAction` (supporting `twoFactorRedirect` branching to `/auth/two-factor`), and `signOutAction`. All `redirect()` calls execute strictly outside `try/catch` blocks after `revalidatePath("/")`.

## Build Plan

- [x] Define `AuthActionState`, Zod v4 auth schemas, and route policy helpers in `src/models/`.
- [x] Implement optimistic cookie routing in `src/proxy.ts` and authoritative server guards in `src/services/guards/session.guard.ts`.
- [x] Implement `mapAuthErrorMessage` and core Server Actions (`signUpWithEmailAction`, `signInWithEmailAction`, `signOutAction`).
- [ ] Build sign-in, sign-up, and protected dashboard UI views bound to `useActionState`.
- [ ] Verify end-to-end flows and add unit + E2E tests.
