import { createFileRoute } from "@tanstack/react-router"
import { getDashboardLoader } from "@viewmodels/loaders/dashboard"
import { DashboardOverviewSection } from "@views/sections/dashboard-overview-section"

/**
 * Protected dashboard overview route resolving the authenticated session
 * snapshot and granted granular permissions via `getDashboardLoader`.
 */
export const Route = createFileRoute("/dashboard/")({
   loader: () => getDashboardLoader(),
   head: () => ({
      meta: [
         { title: "Dashboard | Better Auth Use Case" },
         {
            name: "description",
            content:
               "Protected member workspace displaying active session details and PBAC permissions.",
         },
      ],
   }),
   component: DashboardIndexComponent,
})

/**
 * Renders the dashboard overview section with server-loaded session and PBAC data.
 */
function DashboardIndexComponent() {
   const loaderData = Route.useLoaderData()

   return (
      <DashboardOverviewSection
         sessionSnapshot={loaderData.sessionSnapshot}
         grantedPermissions={loaderData.grantedPermissions}
      />
   )
}
