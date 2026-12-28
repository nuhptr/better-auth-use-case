import { createFileRoute } from "@tanstack/react-router"
import { buildPageHeadMetadata } from "@models/seo"
import { getSessionsLoader } from "@viewmodels/loaders/sessions"
import { SessionsManagementSection } from "@views/sections/sessions-management-section"

/**
 * Protected active device sessions route loading non-secret session items and
 * effective PBAC permissions via `getSessionsLoader`.
 */
export const Route = createFileRoute("/settings/sessions")({
   loader: () => getSessionsLoader(),
   head: () =>
      buildPageHeadMetadata({
         title: "Active Sessions",
         description:
            "Inspect signed-in browsers and devices, revoke individual remote sessions, or sign out all other active sessions.",
         pathname: "/settings/sessions",
         indexable: false,
      }),
   component: SettingsSessionsComponent,
})

/**
 * Renders the active sessions management section with server-loaded session items.
 */
function SettingsSessionsComponent() {
   const loaderData = Route.useLoaderData()

   return (
      <SessionsManagementSection
         sessions={loaderData.sessions}
         grantedPermissions={loaderData.grantedPermissions}
      />
   )
}
