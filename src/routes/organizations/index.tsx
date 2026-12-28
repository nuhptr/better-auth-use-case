import { createFileRoute } from "@tanstack/react-router"
import { buildPageHeadMetadata } from "@models/seo"
import { getOrganizationsLoader } from "@viewmodels/loaders/organizations"
import { AppShellLayout } from "@views/layouts/app-shell-layout"
import { OrganizationsSection } from "@views/sections/organizations-section"

/**
 * Protected multi-tenant organizations workspace route loading memberships,
 * active organization context, members, invitations, and PBAC permissions via
 * `getOrganizationsLoader`.
 */
export const Route = createFileRoute("/organizations/")({
   loader: () => getOrganizationsLoader(),
   head: () =>
      buildPageHeadMetadata({
         title: "Organizations",
         description:
            "Create multi-tenant organization workspaces, switch active context, and manage team members and invitations.",
         pathname: "/organizations",
         indexable: false,
      }),
   component: OrganizationsRouteComponent,
})

/**
 * Renders the organizations management workspace inside `AppShellLayout`.
 */
function OrganizationsRouteComponent() {
   const loaderData = Route.useLoaderData()

   return (
      <AppShellLayout>
         <div className="space-y-8">
            <header className="space-y-1.5">
               <h1 className="text-2xl font-semibold tracking-tight text-ink-primary">
                  Organizations
               </h1>
               <p className="text-sm leading-relaxed text-ink-secondary">
                  Create multi-tenant workspaces, switch your active organization context, and
                  invite teammates with scoped permissions.
               </p>
            </header>

            <OrganizationsSection
               workspaceSnapshot={loaderData.workspaceSnapshot}
               grantedPermissions={loaderData.grantedPermissions}
            />
         </div>
      </AppShellLayout>
   )
}
