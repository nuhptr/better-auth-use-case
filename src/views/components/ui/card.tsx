import type { HTMLAttributes, ReactNode } from "react"
import { mergeClassNames } from "./class-names"

/**
 * Props accepted by structural Card container primitives.
 */
export interface CardProperties extends HTMLAttributes<HTMLDivElement> {
   readonly children?: ReactNode
}

/**
 * Props accepted by the CardTitle heading primitive.
 */
export interface CardTitleProperties extends HTMLAttributes<HTMLHeadingElement> {
   readonly children?: ReactNode
}

/**
 * Props accepted by the CardDescription paragraph primitive.
 */
export interface CardDescriptionProperties extends HTMLAttributes<HTMLParagraphElement> {
   readonly children?: ReactNode
}

/**
 * Minimalist elevated container with a crisp 1px hairline border and rounded-2xl corners.
 */
export function Card({ className, children, ...containerAttributes }: CardProperties) {
   return (
      <div
         className={mergeClassNames(
            "rounded-2xl border border-hairline bg-surface-elevated",
            className
         )}
         {...containerAttributes}
      >
         {children}
      </div>
   )
}

/**
 * Top header section inside a Card for title and supporting description.
 */
export function CardHeader({ className, children, ...headerAttributes }: CardProperties) {
   return (
      <div
         className={mergeClassNames("flex flex-col gap-1.5 p-6 pb-0", className)}
         {...headerAttributes}
      >
         {children}
      </div>
   )
}

/**
 * Primary heading element inside a CardHeader.
 */
export function CardTitle({ className, children, ...headingAttributes }: CardTitleProperties) {
   return (
      <h2
         className={mergeClassNames(
            "text-lg font-semibold tracking-tight text-ink-primary",
            className
         )}
         {...headingAttributes}
      >
         {children}
      </h2>
   )
}

/**
 * Secondary explanatory text inside a CardHeader.
 */
export function CardDescription({
   className,
   children,
   ...paragraphAttributes
}: CardDescriptionProperties) {
   return (
      <p
         className={mergeClassNames("text-sm leading-relaxed text-ink-secondary", className)}
         {...paragraphAttributes}
      >
         {children}
      </p>
   )
}

/**
 * Main content body area inside a Card with generous whitespace.
 */
export function CardContent({ className, children, ...contentAttributes }: CardProperties) {
   return (
      <div className={mergeClassNames("p-6", className)} {...contentAttributes}>
         {children}
      </div>
   )
}

/**
 * Bottom action or metadata bar inside a Card separated by a hairline border.
 */
export function CardFooter({ className, children, ...footerAttributes }: CardProperties) {
   return (
      <div
         className={mergeClassNames(
            "flex items-center justify-between gap-3 border-t border-hairline px-6 py-4",
            className
         )}
         {...footerAttributes}
      >
         {children}
      </div>
   )
}
