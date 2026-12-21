# Design System — Better Auth Use Case

Better Auth Use Case uses a **Threads-inspired minimalist design language** built on Tailwind CSS v4 (`@theme` tokens in `src/styles/globals.css`) and accessible, purely presentational React 19 UI primitives in `src/views/components/ui/`.

## Aesthetic Principles

1. **Crisp 1px Hairlines**: Separate content regions with `1px` neutral borders (`border-hairline`, `border-hairline-strong`) instead of heavy shadows or dark boxed chrome.
2. **Generous Whitespace**: Give authentication forms, security controls, and permission lists ample breathing room (`p-6`, `gap-6`, `py-12`) so users can scan security decisions calmly.
3. **High-Contrast Monochrome Palette**: Pure white canvas (`#ffffff`), subtle `#fafafa` surfaces, and deep neutral inks (`#0a0a0a`, `#525252`, `#737373`) maximize legibility without visual noise.
4. **Subtle Semantic Status Tones**: Reserve color strictly for meaning (`success`, `warning`, `danger`, `info`) using soft tinted surfaces, matching hairline borders, and high-contrast ink.
5. **Accessible by Default (WCAG 2.1 AA)**: Every control supports full keyboard navigation, visible `focus-visible` outlines (`outline-2 outline-offset-2 outline-focus-ring`), semantic ARIA attributes, and live-region error/status announcements.

## Color Tokens (`src/styles/globals.css`)

### Neutral Surfaces & Inks

| Token | Hex | Tailwind Utility Example | Usage |
| --- | --- | --- | --- |
| `--color-canvas` | `#ffffff` | `bg-canvas` | Main page background |
| `--color-surface` | `#fafafa` | `bg-surface` | Subtle inset panels, hover fills, muted badges |
| `--color-surface-elevated` | `#ffffff` | `bg-surface-elevated` | Cards, dialogs, elevated containers |
| `--color-hairline` | `#e5e5e5` | `border-hairline` | Standard 1px dividers and card borders |
| `--color-hairline-strong` | `#d4d4d4` | `border-hairline-strong` | Form inputs, secondary buttons, hover borders |
| `--color-ink-primary` | `#0a0a0a` | `text-ink-primary` | Headings, primary copy, active tabs |
| `--color-ink-secondary` | `#525252` | `text-ink-secondary` | Descriptions, inactive nav links |
| `--color-ink-muted` | `#737373` | `text-ink-muted` | Helper text, timestamps, placeholders |
| `--color-accent` | `#0a0a0a` | `bg-accent` | Primary action buttons and active switches |
| `--color-accent-foreground` | `#ffffff` | `text-accent-foreground` | Labels on primary accent surfaces |
| `--color-focus-ring` | `#171717` | `outline-focus-ring` | Keyboard focus-visible rings |

### Semantic Status Tokens

| Semantic Tone | Surface | Border | Ink |
| --- | --- | --- | --- |
| **Success** | `--color-success-surface` (`#f0fdf4`) | `--color-success-border` (`#bbf7d0`) | `--color-success-ink` (`#166534`) |
| **Warning** | `--color-warning-surface` (`#fffbeb`) | `--color-warning-border` (`#fde68a`) | `--color-warning-ink` (`#92400e`) |
| **Danger / Error** | `--color-danger-surface` (`#fef2f2`) | `--color-danger-border` (`#fecaca`) | `--color-danger-ink` (`#991b1b`) |
| **Info** | `--color-info-surface` (`#f0f9ff`) | `--color-info-border` (`#bae6fd`) | `--color-info-ink` (`#075985`) |

## UI Primitives (`src/views/components/ui/`)

Import shared primitives from `@views/components/ui`:

- **`Button`**: `primary`, `secondary`, `ghost`, `destructive` variants; `sm`, `md`, `lg` sizes; `isLoading` spinner with `aria-busy`.
- **`Input`**: Hairline text input with `hasError` (`aria-invalid`) and autofill-friendly styling.
- **`Label`**: Accessible form label with optional `isRequired` indicator.
- **`FieldError`**: Inline `role="alert"` validation message tied via `id` / `aria-describedby`.
- **`Card`**: Composable `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, and `CardFooter` with `rounded-2xl` hairline borders.
- **`Alert`**: Status banner (`info`, `success`, `warning`, `error`) using `role="alert"` or `role="status"`.
- **`Badge`**: Pill indicator (`default`, `outline`, `success`, `warning`, `destructive`).
- **`Switch`**: Accessible toggle switch (`role="switch"`, `aria-checked`, Space/Enter keyboard support).
- **`TabsBar`**: Hairline tab bar supporting both Next.js route links (`aria-current="page"`) and controlled tab buttons (`role="tab"`).
- **`Separator`**: 1px hairline divider with optional centered label.
- **`Dialog`**: Accessible modal dialog (`role="dialog"`, `aria-modal="true"`, backdrop click & `Escape` dismissal, close button).

## Accessibility Checklist

- Maintain `>= 4.5:1` contrast for all text and interactive labels.
- Always pair `Input` with `Label` (`htmlFor` / `id`) and connect `FieldError` via `aria-describedby` when `hasError` is true.
- Never suppress `:focus-visible` outlines; rely on `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring`.
- Keep all UI primitives strictly presentational (no Prisma, Better Auth server SDK, or business logic imports).
