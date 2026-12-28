import { ChevronDown } from "lucide-react"
import type { SelectHTMLAttributes } from "react"
import { mergeClassNames } from "./class-names"

/**
 * Props accepted by the minimalist hairline Select primitive.
 */
export interface SelectProperties extends SelectHTMLAttributes<HTMLSelectElement> {
   readonly hasError?: boolean
   readonly wrapperClassName?: string
}

/**
 * Crisp 1px hairline native select primitive with `appearance-none` and a
 * properly spaced custom chevron icon, matching `Input` sizing, borders,
 * focus rings, and invalid states across all browsers.
 */
export function Select({
   hasError = false,
   className,
   wrapperClassName,
   children,
   ...selectAttributes
}: SelectProperties) {
   return (
      <div className={mergeClassNames("relative w-full", wrapperClassName)}>
         <select
            aria-invalid={hasError || undefined}
            className={mergeClassNames(
               "block h-10 w-full cursor-pointer appearance-none truncate rounded-xl border py-2 pr-10 pl-3.5 text-sm transition-colors",
               "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
               "disabled:cursor-not-allowed disabled:bg-surface disabled:opacity-60",
               hasError
                  ? "border-danger-border bg-danger-surface/40 text-ink-primary focus-visible:border-danger-ink"
                  : "border-hairline-strong bg-surface-elevated text-ink-primary hover:border-ink-muted/60 focus-visible:border-ink-primary",
               className
            )}
            {...selectAttributes}
         >
            {children}
         </select>
         <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-muted"
         />
      </div>
   )
}
