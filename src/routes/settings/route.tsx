import { createFileRoute, Outlet } from "@tanstack/react-router"
import { AppShellLayout } from "@views/layouts/app-shell-layout"

/**
 * Protected settings layout route wrapping nested settings views inside
 * `AppShellLayout`. Session enforcement is performed directly by child server
 * loaders so switching settings tabs avoids a blocking `beforeLoad` round-trip.
 */
export const Route = createFileRoute("/settings")({
   component: SettingsLayoutComponent,
})

/**
 * Renders the Settings header and nested settings outlet inside `AppShellLayout`.
 */
function SettingsLayoutComponent() {
   return (
      <AppShellLayout>
         <div className="space-y-8">
            <header className="space-y-1.5">
               <h1 className="text-2xl font-semibold tracking-tight text-ink-primary">Settings</h1>
               <p className="text-sm leading-relaxed text-ink-secondary">
                  Manage your personal profile, password security, two-factor authentication,
                  connected OAuth accounts, and active device sessions.
               </p>
            </header>

            <Outlet />
         </div>
      </AppShellLayout>
   )
}
