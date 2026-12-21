import type { ReactNode } from "react"
import { SidebarNavigation } from "@views/components/navigation/sidebar-navigation"
import { WorkspaceTopHeader } from "@views/components/navigation/workspace-top-header"

/**
 * Props accepted by the shared minimalist split-pane AppShellLayout.
 */
export interface AppShellLayoutProperties {
   readonly children: ReactNode
}

/**
 * Shared two-column minimalist application shell pairing a cool-gray grouped
 * navigation sidebar with a sticky top header bar and pure white main canvas.
 */
export function AppShellLayout({ children }: AppShellLayoutProperties) {
   return (
      <div className="min-h-screen bg-canvas text-ink-primary md:flex">
         <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:border focus:border-hairline-strong focus:bg-canvas focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ink-primary focus:outline-2 focus:outline-offset-2 focus:outline-focus-ring"
         >
            Skip to main content
         </a>

         <SidebarNavigation />

         <div className="flex min-w-0 flex-1 flex-col bg-canvas">
            <WorkspaceTopHeader />

            <main id="main-content" className="flex-1">
               <div className="mx-auto max-w-4xl px-6 py-8 md:px-10 md:py-10">{children}</div>
            </main>
         </div>
      </div>
   )
}
