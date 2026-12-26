import { cva } from "class-variance-authority"
import type { HTMLAttributes, ReactNode } from "react"
import { mergeClassNames } from "./class-names"

/**
 * Supported visual variants for the minimalist Badge primitive.
 */
export type BadgeVariant = "default" | "outline" | "success" | "warning" | "destructive"

/**
 * Props accepted by the Badge status indicator component.
 */
export interface BadgeProperties extends HTMLAttributes<HTMLSpanElement> {
   readonly variant?: BadgeVariant
   readonly children?: ReactNode
}

const badgeVariants = cva(
   "inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium leading-tight",
   {
      variants: {
         variant: {
            default: "border-hairline bg-surface text-ink-primary",
            outline: "border-hairline-strong bg-transparent text-ink-secondary",
            success: "border-success-border bg-success-surface text-success-ink",
            warning: "border-warning-border bg-warning-surface text-warning-ink",
            destructive: "border-danger-border bg-danger-surface text-danger-ink",
         },
      },
      defaultVariants: {
         variant: "default",
      },
   }
)

/**
 * Compact rounded-full hairline pill badge built with CVA (devl.dev / coss UI
 * foundation) for status labels, roles, and permissions.
 */
export function Badge({
   variant = "default",
   className,
   children,
   ...spanAttributes
}: BadgeProperties) {
   return (
      <span className={mergeClassNames(badgeVariants({ variant }), className)} {...spanAttributes}>
         {children}
      </span>
   )
}
