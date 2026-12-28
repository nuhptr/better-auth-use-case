import { Button as BaseButton } from "@base-ui/react/button"
import { cva } from "class-variance-authority"
import { Loader2 } from "lucide-react"
import type { ButtonHTMLAttributes, ReactNode } from "react"
import { mergeClassNames } from "./class-names"

/**
 * Supported visual variants for the minimalist Button primitive.
 */
export type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive"

/**
 * Supported sizing scales for the minimalist Button primitive.
 */
export type ButtonSize = "sm" | "md" | "lg"

/**
 * Props accepted by the accessible Button component.
 */
export interface ButtonProperties extends ButtonHTMLAttributes<HTMLButtonElement> {
   readonly variant?: ButtonVariant
   readonly size?: ButtonSize
   readonly isLoading?: boolean
   readonly children?: ReactNode
}

const buttonVariants = cva(
   "inline-flex cursor-pointer items-center justify-center font-medium transition-colors select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:pointer-events-none disabled:opacity-50",
   {
      variants: {
         variant: {
            primary:
               "border border-accent bg-accent text-accent-foreground shadow-xs hover:border-accent-hover hover:bg-accent-hover active:opacity-90",
            secondary:
               "border border-hairline-strong bg-surface-elevated text-ink-primary shadow-2xs hover:bg-surface active:bg-hairline/40",
            ghost: "border border-transparent bg-transparent text-ink-secondary hover:bg-surface hover:text-ink-primary",
            destructive:
               "border border-danger-border bg-danger-surface text-danger-ink hover:bg-danger-border/40",
         },
         size: {
            sm: "h-8 rounded-lg px-3 text-xs gap-1.5",
            md: "h-10 rounded-xl px-4 text-sm gap-2",
            lg: "h-11 rounded-xl px-5 text-sm gap-2",
         },
      },
      defaultVariants: {
         variant: "primary",
         size: "md",
      },
   }
)

/**
 * Minimalist button primitive built on `@base-ui/react/button` and CVA
 * (devl.dev / coss UI foundation) with loading state and WCAG focus rings.
 */
export function Button({
   variant = "primary",
   size = "md",
   isLoading = false,
   disabled = false,
   type = "button",
   className,
   children,
   ...buttonAttributes
}: ButtonProperties) {
   return (
      <BaseButton
         type={type}
         disabled={disabled || isLoading}
         aria-busy={isLoading || undefined}
         className={mergeClassNames(buttonVariants({ variant, size }), className)}
         {...buttonAttributes}
      >
         {isLoading ? (
            <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden="true" />
         ) : null}
         {children}
      </BaseButton>
   )
}
