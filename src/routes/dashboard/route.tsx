import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import { getRootSessionLoader } from "@viewmodels/loaders/root-session"
import { AppShellLayout } from "@views/layouts/app-shell-layout"

/**
 * Protected dashboard layout route enforcing an active authenticated session
 * before rendering child dashboard routes inside `AppShellLayout`.
 */
export const Route = createFileRoute("/dashboard")({
   beforeLoad: async ({ location }) => {
      const activeSession = await getRootSessionLoader()
      if (!activeSession) {
         throw redirect({
            to: "/auth/sign-in",
            search: { callbackUrl: location.pathname },
         })
      }
   },
   component: DashboardLayoutComponent,
})

/**
 * Renders the shared workspace shell around nested dashboard routes.
 */
function DashboardLayoutComponent() {
   return (
      <AppShellLayout>
         <Outlet />
      </AppShellLayout>
   )
}
