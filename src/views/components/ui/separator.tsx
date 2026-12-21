/**
 * Props accepted by the minimalist hairline Separator primitive.
 */
export interface SeparatorProperties {
   readonly label?: string
   readonly className?: string
}

/**
 * Renders a crisp 1px hairline horizontal divider, optionally displaying a centered
 * caption label such as "or" between authentication methods.
 */
export function Separator({ label, className = "" }: SeparatorProperties) {
   if (!label) {
      const dividerClassName = ["h-px w-full bg-hairline", className].filter(Boolean).join(" ")
      return <div role="separator" aria-orientation="horizontal" className={dividerClassName} />
   }

   const containerClassName = ["flex items-center gap-3", className].filter(Boolean).join(" ")

   return (
      <div role="separator" aria-orientation="horizontal" className={containerClassName}>
         <span className="h-px flex-1 bg-hairline" aria-hidden="true" />
         <span className="text-xs font-medium tracking-wide text-ink-muted uppercase">{label}</span>
         <span className="h-px flex-1 bg-hairline" aria-hidden="true" />
      </div>
   )
}
