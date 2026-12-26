import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import { getRootSessionLoader } from "@viewmodels/loaders/root-session"
import { AppShellLayout } from "@views/layouts/app-shell-layout"

/**
 * Protected settings layout route enforcing an authenticated session before
 * rendering the shared workspace shell and Settings header around child routes.
 */
export const Route = createFileRoute("/settings")({
   beforeLoad: async ({ location }) => {
      const activeSession = await getRootSessionLoader()
      if (!activeSession) {
         throw redirect({
            to: "/auth/sign-in",
            search: { callbackUrl: location.pathname },
         })
      }
   },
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
