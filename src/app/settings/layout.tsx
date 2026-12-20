import type { ReactNode } from "react"
import { requireAuthenticatedSession } from "@services/guards/session.guard"
import { SettingsTabsNavigation } from "@views/components/settings-tabs-navigation"
import { AppShellLayout } from "@views/layouts/app-shell-layout"

/**
 * Props accepted by the protected SettingsLayout shell.
 */
export interface SettingsLayoutProperties {
   readonly children: ReactNode
}

/**
 * Protected App Router layout enforcing an authenticated session before
 * rendering the shared AppShellLayout and minimalist settings TabsBar.
 */
export default async function SettingsLayout({ children }: SettingsLayoutProperties) {
   await requireAuthenticatedSession()

   return (
      <AppShellLayout>
         <div className="space-y-8">
            <header className="space-y-4">
               <div className="space-y-1.5">
                  <h1 className="text-2xl font-semibold tracking-tight text-ink-primary">
                     Account settings
                  </h1>
                  <p className="text-sm leading-relaxed text-ink-secondary">
                     Manage your personal profile, password security, two-factor authentication,
                     connected OAuth accounts, and active device sessions.
                  </p>
               </div>

               <SettingsTabsNavigation />
            </header>

            {children}
         </div>
      </AppShellLayout>
   )
}
