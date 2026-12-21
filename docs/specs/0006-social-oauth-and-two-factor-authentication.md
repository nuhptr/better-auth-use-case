# 0006. Social OAuth and Two-Factor Authentication

**Date**: 2026-12-21
**Status**: Accepted

## Summary

This specification defines Slice 3 (Features 8 and 9): GitHub and Google OAuth sign-in with trusted account linking, accessible OAuth callback error presentation, and TOTP two-factor authentication enrollment, backup codes, and login challenge verification backed by Better Auth.

## Context

Users expect one-click social authentication alongside email/password credentials, as well as the ability to link or unlink external identity providers without accidentally locking themselves out. Accounts that handle security settings or access-control administration also require an authenticator-app second factor (TOTP) with single-use backup codes for recovery.

## Decision

### 1. Social OAuth and Account Linking (Feature 8)

- **Conditional provider registration**: `src/services/adapters/better-auth.ts` registers GitHub and Google OAuth providers only when their corresponding `varlock`-validated client ID and client secret environment variables are configured.
- **Trusted account linking**: `account.accountLinking` is enabled with `trustedProviders: ["github", "google"]` so verified emails can safely link across providers while preventing silent takeover of unverified accounts.
- **OAuth error mapping**: `src/viewmodels/mappers/oauth-error.mapper.ts` provides a pure `mapOAuthErrorMessage(errorCode)` mapper returning structured `OAuthErrorPresentation` (`title`, `description`, `recoveryHint`) for `OAuthAccountNotLinked`, `access_denied`, `state_mismatch`, `email_not_found`, `account_already_linked`, and a safe default fallback.
- **Connected account management**: `unlinkAccountAction` in `src/viewmodels/actions/settings.actions.ts` enforces `security:manage` via PBAC, resolves the user's linked Better Auth account record, and delegates to `betterAuthInstance.api.unlinkAccount` while preserving Better Auth's last-account lockout protection.

### 2. Two-Factor Authentication (Feature 9)

- **Server plugin**: `twoFactor({ issuer: "Better Auth Use Case" })` is enabled in `betterAuthInstance` and paired with the `twoFactorClient` plugin in `src/services/adapters/better-auth.client.ts`.
- **Login challenge routing**: `signInWithEmailAction` inspects `twoFactorRedirect` on the Better Auth sign-in response and redirects to `/auth/two-factor` whenever a second factor is required before completing session establishment.
- **Enrollment and backup codes**: Authenticated users with `security:manage` enable TOTP via QR code / secret URI verification, receive one-time backup codes, and can disable 2FA with password confirmation from `/settings`.
- **Verification modes**: `/auth/two-factor` supports 6-digit TOTP verification and single-use backup code recovery, plus optional trusted-device marking.

## Build Plan

- [x] Configure conditional GitHub/Google OAuth providers, trusted account linking, and the `twoFactor` plugin in `src/services/adapters/better-auth.ts`.
- [x] Implement `mapOAuthErrorMessage` in `src/viewmodels/mappers/oauth-error.mapper.ts`.
- [x] Implement `unlinkAccountAction` in `src/viewmodels/actions/settings.actions.ts`.
- [ ] Build `/auth/error` OAuth error view, `/auth/two-factor` challenge view, and 2FA / linked-account controls in `/settings`.
- [ ] Verify end-to-end OAuth error handling and TOTP enrollment/challenge flows with unit and E2E tests.
