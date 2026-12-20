import Link from "next/link"
import type { ReactNode } from "react"

/**
 * Navigation item descriptor rendered inside the AppShellLayout top hairline bar.
 */
export interface AppShellNavigationItem {
   readonly href: string
   readonly label: string
}

/**
 * Props accepted by the shared minimalist AppShellLayout.
 */
export interface AppShellLayoutProperties {
   readonly children: ReactNode
}

const PRIMARY_NAVIGATION_ITEMS: readonly AppShellNavigationItem[] = [
   { href: "/", label: "Overview" },
   { href: "/dashboard", label: "Dashboard" },
   { href: "/settings", label: "Settings" },
   { href: "/organizations", label: "Organizations" },
   { href: "/admin/access-control", label: "Access Control" },
]

/**
 * Shared Threads-inspired application shell providing an accessible skip link,
 * minimalist 1px hairline top navigation bar, and generous centered whitespace.
 */
export function AppShellLayout({ children }: AppShellLayoutProperties) {
   return (
      <div className="min-h-screen bg-canvas text-ink-primary">
         <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:border focus:border-hairline-strong focus:bg-canvas focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ink-primary focus:outline-2 focus:outline-offset-2 focus:outline-focus-ring"
         >
            Skip to main content
         </a>

         <header className="sticky top-0 z-30 border-b border-hairline bg-canvas/95 backdrop-blur-xs">
            <div className="mx-auto flex min-h-14 max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-2.5">
               <div className="flex items-center gap-6">
                  <Link
                     href="/"
                     className="rounded-md text-sm font-semibold tracking-tight text-ink-primary transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                     better-auth-use-case
                  </Link>

                  <nav
                     aria-label="Primary navigation"
                     className="flex flex-wrap items-center gap-1"
                  >
                     {PRIMARY_NAVIGATION_ITEMS.map((navigationItem) => (
                        <Link
                           key={navigationItem.href}
                           href={navigationItem.href}
                           className="rounded-lg px-3 py-1.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                        >
                           {navigationItem.label}
                        </Link>
                     ))}
                  </nav>
               </div>

               <div className="flex items-center gap-3">
                  <Link
                     href="/auth/sign-in"
                     className="inline-flex h-8 items-center justify-center rounded-lg border border-hairline-strong bg-surface-elevated px-3.5 text-xs font-medium text-ink-primary transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                     Sign in
                  </Link>
               </div>
            </div>
         </header>

         <main id="main-content" className="mx-auto max-w-3xl px-6 py-12">
            {children}
         </main>
      </div>
   )
}
