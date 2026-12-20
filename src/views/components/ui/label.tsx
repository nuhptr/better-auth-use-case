import type { LabelHTMLAttributes, ReactNode } from "react"

/**
 * Props accepted by the accessible form Label primitive.
 */
export interface LabelProperties extends LabelHTMLAttributes<HTMLLabelElement> {
   readonly isRequired?: boolean
   readonly children?: ReactNode
}

/**
 * Minimalist form label primitive with an optional accessible required marker.
 */
export function Label({
   isRequired = false,
   className = "",
   children,
   ...labelAttributes
}: LabelProperties) {
   const composedClassName = [
      "inline-flex items-center gap-1 text-sm font-medium text-ink-primary",
      className,
   ]
      .filter(Boolean)
      .join(" ")

   return (
      <label className={composedClassName} {...labelAttributes}>
         <span>{children}</span>
         {isRequired ? (
            <span className="text-danger-ink" aria-hidden="true">
               *
            </span>
         ) : null}
      </label>
   )
}
