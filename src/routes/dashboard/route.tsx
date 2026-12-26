import { createFileRoute, Outlet } from "@tanstack/react-router"
import { AppShellLayout } from "@views/layouts/app-shell-layout"

/**
 * Protected dashboard layout route wrapping nested dashboard views inside
 * `AppShellLayout`. Session enforcement is performed directly by child server
 * loaders so navigation avoids a blocking duplicate `beforeLoad` round-trip.
 */
export const Route = createFileRoute("/dashboard")({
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
