# 0008. Session and Device Management

**Date**: 2026-12-21
**Status**: Accepted

## Summary

This specification defines Feature 12 (Session and Device Management) in Slice 5: listing active authentication sessions enriched with parsed device, browser, and operating system labels, revoking individual device sessions, and signing out all other active sessions while keeping the current session intact.

## Context

Authenticated users need visibility into every active browser or device signed into their account and the ability to revoke compromised or stale sessions immediately. Session revocation must be gated by the granular `sessions:manage` PBAC permission code rather than hardcoded role checks, and User-Agent parsing must live in a pure, dependency-free presentation mapper testable with `bun test`.

## Decision

### 1. Domain Contracts (`src/models/session-management.model.ts`)

- `DeviceSessionItem`: Immutable presentation contract exposing `sessionId`, `token`, `isCurrentSession`, `deviceLabel`, `browserLabel`, `operatingSystemLabel`, `ipAddress`, `createdAt`, and `expiresAt`.
- `revokeSessionSchema`: Zod v4 schema validating a non-empty opaque `sessionToken`.

### 2. Pure User-Agent Mapper (`src/viewmodels/mappers/user-agent.mapper.ts`)

- `ParsedUserAgent`: Immutable contract exposing `deviceLabel`, `browserLabel`, and `operatingSystemLabel`.
- `parseUserAgentMetadata(rawUserAgent)`: Pure, side-effect-free parser classifying operating systems (iOS, Android, ChromeOS, Windows, macOS, Linux), browsers (Microsoft Edge, Opera, Firefox, Chrome, Safari), and device form factors (`Mobile`, `Tablet`, `Desktop`, `Unknown device`) with safe fallbacks for missing or unrecognized strings.
- `mapSessionToDeviceItem(rawSession, currentSessionId)`: Pure mapper combining `parseUserAgentMetadata`, ISO-8601 timestamp normalization, IP fallback handling, and `isCurrentSession` comparison.

### 3. Server Action ViewModels (`src/viewmodels/actions/session.actions.ts`)

- `revokeSingleSessionAction`: Enforces `PERMISSION_CODES.SESSIONS_MANAGE` via `evaluatePermission`, validates `revokeSessionSchema`, calls `betterAuthInstance.api.revokeSession({ body: { token }, headers })`, and revalidates `/settings/sessions`.
- `revokeOtherSessionsAction`: Enforces `PERMISSION_CODES.SESSIONS_MANAGE` via `evaluatePermission`, calls `betterAuthInstance.api.revokeOtherSessions({ headers })`, and revalidates `/settings/sessions`.

## Build Plan

- [x] Define `DeviceSessionItem` and `revokeSessionSchema` in `src/models/session-management.model.ts`.
- [x] Implement `parseUserAgentMetadata` and `mapSessionToDeviceItem` in `src/viewmodels/mappers/user-agent.mapper.ts`.
- [x] Implement `revokeSingleSessionAction` and `revokeOtherSessionsAction` in `src/viewmodels/actions/session.actions.ts`.
- [ ] Build `/settings/sessions` page and presentational session list view.
- [ ] Verify User-Agent parsing and session revocation flows with unit and E2E tests.
