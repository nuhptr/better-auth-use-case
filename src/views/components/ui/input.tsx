import type { InputHTMLAttributes } from "react"

/**
 * Props accepted by the minimalist hairline Input primitive.
 */
export interface InputProperties extends InputHTMLAttributes<HTMLInputElement> {
   readonly hasError?: boolean
}

/**
 * Crisp 1px hairline text input primitive with accessible invalid state,
 * clean autofill ergonomics, and visible keyboard focus outlines.
 */
export function Input({
   hasError = false,
   className = "",
   type = "text",
   ...inputAttributes
}: InputProperties) {
   const borderStyle = hasError
      ? "border-danger-border bg-danger-surface/40 text-ink-primary focus-visible:border-danger-ink"
      : "border-hairline-strong bg-surface-elevated text-ink-primary hover:border-ink-muted/60 focus-visible:border-ink-primary"

   const composedClassName = [
      "flex h-10 w-full rounded-xl border px-3.5 text-sm transition-colors",
      "placeholder:text-ink-muted",
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
      "disabled:cursor-not-allowed disabled:bg-surface disabled:opacity-60",
      "autofill:bg-surface-elevated autofill:text-ink-primary",
      borderStyle,
      className,
   ]
      .filter(Boolean)
      .join(" ")

   return (
      <input
         type={type}
         aria-invalid={hasError || undefined}
         className={composedClassName}
         {...inputAttributes}
      />
   )
}
