import { Separator as BaseSeparator } from "@base-ui/react/separator"
import { mergeClassNames } from "./class-names"

/**
 * Props accepted by the minimalist hairline Separator primitive.
 */
export interface SeparatorProperties {
   readonly label?: string
   readonly className?: string
}

/**
 * Renders a crisp 1px hairline horizontal divider built on
 * `@base-ui/react/separator`, optionally displaying a centered caption label.
 */
export function Separator({ label, className }: SeparatorProperties) {
   if (!label) {
      return (
         <BaseSeparator
            orientation="horizontal"
            className={mergeClassNames("h-px w-full bg-hairline", className)}
         />
      )
   }

   return (
      <div
         role="separator"
         aria-orientation="horizontal"
         className={mergeClassNames("flex items-center gap-3", className)}
      >
         <span className="h-px flex-1 bg-hairline" aria-hidden="true" />
         <span className="text-xs font-medium tracking-wide text-ink-muted uppercase">{label}</span>
         <span className="h-px flex-1 bg-hairline" aria-hidden="true" />
      </div>
   )
}
