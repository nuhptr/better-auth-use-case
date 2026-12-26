import { Link } from "@tanstack/react-router"
import type { ReactNode } from "react"
import { ArrowLeft } from "lucide-react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from "@views/components/ui"

/**
 * Props accepted by the minimalist Threads-inspired AuthCardLayout wrapper.
 */
export interface AuthCardLayoutProperties {
   readonly title: string
   readonly description: string
   readonly children: ReactNode
   readonly footer?: ReactNode
}

/**
 * Centered minimalist authentication frame with a subtle brand header link,
 * crisp 1px hairline card container, accessible heading hierarchy, and optional
 * footer navigation slot.
 */
export function AuthCardLayout({ title, description, children, footer }: AuthCardLayoutProperties) {
   return (
      <div className="min-h-screen bg-canvas text-ink-primary">
         <a
            href="#auth-main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:border focus:border-hairline-strong focus:bg-canvas focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ink-primary focus:outline-2 focus:outline-offset-2 focus:outline-focus-ring"
         >
            Skip to authentication form
         </a>

         <header className="border-b border-hairline bg-canvas/95 backdrop-blur-xs">
            <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
               <Link
                  to="/"
                  className="inline-flex items-center gap-2 rounded-md text-sm font-semibold tracking-tight text-ink-primary transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
               >
                  <ArrowLeft className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                  <span>better-auth-use-case</span>
               </Link>

               <Link
                  to="/dashboard"
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-surface hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
               >
                  Dashboard
               </Link>
            </div>
         </header>

         <main id="auth-main-content" className="mx-auto max-w-md px-6 py-10 sm:py-16">
            <Card>
               <CardHeader>
                  <h1 className="text-xl font-semibold tracking-tight text-ink-primary">{title}</h1>
                  <CardDescription>{description}</CardDescription>
               </CardHeader>

               <CardContent>{children}</CardContent>

               {footer ? (
                  <CardFooter className="justify-center text-center text-sm text-ink-secondary">
                     {footer}
                  </CardFooter>
               ) : null}
            </Card>
         </main>
      </div>
   )
}
