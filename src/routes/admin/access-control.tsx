import { createFileRoute } from "@tanstack/react-router"
import { getAccessControlLoader } from "@viewmodels/loaders/access-control"
import { AppShellLayout } from "@views/layouts/app-shell-layout"
import { AccessControlSection } from "@views/sections/access-control-section"

/**
 * Protected PBAC access-control administration route resolving effective
 * permissions, roles, and user assignments via `getAccessControlLoader`.
 */
export const Route = createFileRoute("/admin/access-control")({
   loader: () => getAccessControlLoader(),
   head: () => ({
      meta: [
         { title: "Access Control | Better Auth Use Case" },
         {
            name: "description",
            content:
               "Inspect granular PBAC permissions, seed starter roles, and manage user role assignments.",
         },
      ],
   }),
   component: AccessControlRouteComponent,
})

/**
 * Renders the access control administration workspace inside `AppShellLayout`.
 */
function AccessControlRouteComponent() {
   const loaderData = Route.useLoaderData()

   return (
      <AppShellLayout>
         <div className="space-y-8">
            <header className="space-y-1.5">
               <h1 className="text-2xl font-semibold tracking-tight text-ink-primary">
                  Access control
               </h1>
               <p className="text-sm leading-relaxed text-ink-secondary">
                  Granular Permission-Based Access Control (PBAC) registry and role assignment
                  management.
               </p>
            </header>

            <AccessControlSection
               grantedPermissions={loaderData.grantedPermissions}
               roles={loaderData.roles}
               users={loaderData.users}
               canBootstrapAccessControl={loaderData.canBootstrapAccessControl}
            />
         </div>
      </AppShellLayout>
   )
}
