# 0003. Minimalist Design System and UI Primitives

**Date**: 2026-12-21
**Status**: Accepted

## Summary

This specification defines the Threads-inspired minimalist visual language, Tailwind CSS v4 `@theme` design tokens, and accessible reusable UI primitive library under `src/views/components/ui/` for Better Auth Use Case. Every authentication, security, organization, and access-control surface consumes these hairline primitives and semantic tokens so the application stays visually calm, consistent, and compliant with WCAG 2.1 AA.

## Context

Authentication and security interfaces carry high cognitive load: forms, passkey prompts, two-factor recovery codes, session lists, and permission matrices. Heavy drop shadows, saturated chrome, and inconsistent spacing obscure critical security states. At the same time, raw unstyled HTML elements lack consistent keyboard focus indicators, error announcements, and mobile ergonomics.

To keep Views strictly presentational under MVVM and SOLID (SRP, OCP, ISP), all shared UI primitives live under `src/views/components/ui/`, expose narrow typed contracts, and never import backend adapters, Prisma clients, or Better Auth SDK modules.

## Design System Decisions

### 1. Threads-Inspired Minimalist Aesthetic

- **Surface hierarchy**: Pure white canvas (`#ffffff`), subtle neutral surface (`#fafafa`), and elevated white cards (`#ffffff`) separated by crisp `1px` hairline borders (`#e5e5e5`) rather than heavy elevation shadows.
- **Typography & contrast**: High-contrast neutral inks (`#0a0a0a` primary, `#525252` secondary, `#737373` muted) meeting WCAG 2.1 AA contrast ratios (`>= 4.5:1` for body text and interactive labels).
- **Generous whitespace**: Spacious card padding (`p-6`), clear vertical section rhythm (`space-y-6` / `py-12`), and uncluttered single-column or narrow-container layouts (`max-w-3xl` / `max-w-5xl`).
- **Subtle semantic status tones**: Muted tinted surfaces with matching hairline borders and high-contrast ink for `success`, `warning`, `danger` (error), and `info` states.

### 2. Tailwind CSS v4 `@theme` Tokens (`src/styles/globals.css`)

| Token | Value | Purpose |
| --- | --- | --- |
| `--color-canvas` | `#ffffff` | Primary viewport background |
| `--color-surface` | `#fafafa` | Subtle recessed surface and hover fills |
| `--color-surface-elevated` | `#ffffff` | Cards, dialogs, and raised containers |
| `--color-hairline` | `#e5e5e5` | Standard 1px divider and container stroke |
| `--color-hairline-strong` | `#d4d4d4` | Interactive control borders and hover borders |
| `--color-ink-primary` | `#0a0a0a` | Primary headings, labels, and body copy |
| `--color-ink-secondary` | `#525252` | Supporting descriptions and secondary links |
| `--color-ink-muted` | `#737373` | Captions, placeholders, and metadata |
| `--color-accent` | `#0a0a0a` | Primary interactive fills |
| `--color-accent-foreground` | `#ffffff` | Text and icons on primary fills |
| `--color-focus-ring` | `#171717` | High-contrast keyboard focus outline |
| `--color-success-surface` / `-border` / `-ink` | `#f0fdf4` / `#bbf7d0` / `#166534` | Confirmation and verified states |
| `--color-warning-surface` / `-border` / `-ink` | `#fffbeb` / `#fde68a` / `#92400e` | Caution and pending states |
| `--color-danger-surface` / `-border` / `-ink` | `#fef2f2` / `#fecaca` / `#991b1b` | Errors and destructive actions |
| `--color-info-surface` / `-border` / `-ink` | `#f0f9ff` / `#bae6fd` / `#075985` | Informational banners and guidance |

### 3. Reusable UI Primitives (`src/views/components/ui/`)

All primitives are exported from `src/views/components/ui/index.ts`:

- `Button` (`button.tsx`): Variants `primary`, `secondary`, `ghost`, `destructive`; sizes `sm`, `md`, `lg`; `isLoading` spinner with `aria-busy` and automatic `disabled` guard.
- `Input` (`input.tsx`): Crisp `1px` hairline input with `hasError` setting `aria-invalid`, generous touch target height, and clean autofill/keyboard styling.
- `Label` (`label.tsx`): Form label with optional `isRequired` accessible indicator.
- `FieldError` (`field-error.tsx`): Renders `role="alert"` inline validation text only when `errorMessage` is present.
- `Card` (`card.tsx`): `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` with `rounded-2xl` and `1px` `border-hairline`.
- `Alert` (`alert.tsx`): Tones `info`, `success`, `warning`, `error`, optional `title`, semantic ARIA roles (`role="alert"` for error/warning, `role="status"` for info/success).
- `Badge` (`badge.tsx`): Compact pill status badges (`default`, `outline`, `success`, `warning`, `destructive`).
- `Switch` (`switch.tsx`): Client component implementing `role="switch"`, `aria-checked`, Space/Enter keyboard toggling, and visible focus ring.
- `TabsBar` (`tabs.tsx`): Hairline horizontal tab navigation supporting Next.js `Link` items (`aria-current="page"`) or controlled tab buttons (`role="tablist"` / `role="tab"` / `aria-selected`).
- `Separator` (`separator.tsx`): Thin `1px` hairline divider with optional centered label (e.g., `"or"` in OAuth dividers).
- `Dialog` (`dialog.tsx`): Client modal dialog with backdrop, `role="dialog"`, `aria-modal="true"`, `Escape` key dismissal, and accessible close button.

### 4. Shared Application Shell (`src/views/layouts/app-shell-layout.tsx`)

The shared `AppShellLayout` provides:
- Skip-to-main-content link for keyboard users.
- Sticky/top minimalist `1px` hairline navigation header with links to `/`, `/dashboard`, `/settings`, `/organizations`, `/admin/access-control`, and `/auth/sign-in`.
- Generous responsive padding and clear `focus-visible` outlines on every interactive link.

## Accessibility Requirements (WCAG 2.1 AA)

1. **Keyboard operability**: Every interactive primitive (`Button`, `Input`, `Switch`, `TabsBar`, `Dialog`, navigation links) is reachable via `Tab` and operable with `Enter`, `Space`, and `Escape` as appropriate.
2. **Visible focus rings**: All interactive controls render `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring`.
3. **Live feedback**: Validation errors use `role="alert"`, informational and success alerts use `role="status"`, and loading buttons expose `aria-busy="true"`.
4. **Canonical Tailwind CSS v4**: Use canonical utility classes (`size-*`, `shrink-0`, `outline-2`) without arbitrary pixel overrides where scale tokens exist.
