# 0005. Email Verification and Password Recovery

**Date**: 2026-12-21
**Status**: Accepted

## Summary

This specification defines Slice 2 (Features 6 and 7): mandatory email verification on credential registration, verification resend without account enumeration, and time-limited forgot-password and reset-password recovery flows backed by Better Auth and the `EmailService` port.

## Context

Credential sign-in requires verified email ownership (`requireEmailVerification: true` in `src/services/adapters/better-auth.ts`) to prevent account takeover and unverified spam registrations. Users also need a safe self-service path to recover forgotten passwords without leaking whether an email address is registered.

## Decision

### 1. Email Verification Flow (Feature 6)

- **Registration trigger**: `signUpWithEmailAction` invokes `betterAuthInstance.api.signUpEmail` with `callbackURL: "/dashboard"`. Better Auth sends a signed verification link through `createEmailService()` (`ConsoleEmailAdapter` in local dev, `ResendEmailAdapter` when `RESEND_API_KEY` is configured).
- **Unverified sign-in blocking**: Attempting credential sign-in before verification throws `EMAIL_NOT_VERIFIED`. `mapAuthErrorMessage` flags `requiresVerification: true`, allowing the sign-in view to surface an immediate resend action pre-populated with `emailHint`.
- **Resend action**: `resendVerificationEmailAction` validates input via `resendVerificationSchema`, calls `betterAuthInstance.api.sendVerificationEmail`, and returns a non-leaking confirmation message.
- **Verification landing**: `/auth/verify-email` surfaces verified confirmation, invalid/expired token error guidance, and a resend form.

### 2. Forgot and Reset Password Flow (Feature 7)

- **Forgot password**: `requestPasswordResetAction` validates input via `forgotPasswordSchema` and calls `betterAuthInstance.api.requestPasswordReset` with `redirectTo: "${ENV.BETTER_AUTH_URL}/auth/reset-password"`. It always returns a non-leaking confirmation message after validation to prevent email enumeration.
- **Reset password**: `resetPasswordAction` validates `token`, `newPassword` (minimum 8 characters), and matching `confirmPassword` via `resetPasswordSchema`, then calls `betterAuthInstance.api.resetPassword`. Better Auth updates the hashed credential and invalidates the single-use token.
- **Error states**: Missing, invalid, or expired reset tokens map cleanly through `mapAuthErrorMessage` (`INVALID_TOKEN`, `TOKEN_EXPIRED`) so the reset view guides the user back to `/auth/forgot-password`.

## Build Plan

- [x] Add `resendVerificationSchema`, `forgotPasswordSchema`, and `resetPasswordSchema` to `src/models/auth-forms.model.ts`.
- [x] Implement `resendVerificationEmailAction`, `requestPasswordResetAction`, and `resetPasswordAction` in `src/viewmodels/actions/auth.actions.ts`.
- [x] Map `EMAIL_NOT_VERIFIED`, `INVALID_TOKEN`, and `TOKEN_EXPIRED` in `src/viewmodels/mappers/auth-error.mapper.ts`.
- [ ] Build `/auth/verify-email`, `/auth/forgot-password`, and `/auth/reset-password` views.
- [ ] Verify end-to-end verification and recovery flows and add unit + E2E tests.
