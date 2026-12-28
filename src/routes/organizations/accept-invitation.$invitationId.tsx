import { createFileRoute } from "@tanstack/react-router"
import { buildPageHeadMetadata } from "@models/seo"
import { getInvitationLoader } from "@viewmodels/loaders/invitation"
import { AppShellLayout } from "@views/layouts/app-shell-layout"
import { AcceptInvitationSection } from "@views/sections/accept-invitation-section"

/**
 * Protected dynamic organization invitation acceptance route resolving the
 * requested invitation via `getInvitationLoader`.
 */
export const Route = createFileRoute("/organizations/accept-invitation/$invitationId")({
   loader: ({ params }) =>
      getInvitationLoader({
         data: {
            invitationId: params.invitationId,
         },
      }),
   head: () =>
      buildPageHeadMetadata({
         title: "Accept Invitation",
         description: "Review and accept a multi-tenant organization workspace invitation.",
         indexable: false,
      }),
   component: AcceptInvitationRouteComponent,
})

/**
 * Renders the organization invitation acceptance view inside `AppShellLayout`.
 */
function AcceptInvitationRouteComponent() {
   const loaderData = Route.useLoaderData()

   return (
      <AppShellLayout>
         <div className="space-y-8">
            <header className="space-y-1.5">
               <h1 className="text-2xl font-semibold tracking-tight text-ink-primary">
                  Accept organization invitation
               </h1>
               <p className="text-sm leading-relaxed text-ink-secondary">
                  Confirm your membership to join this multi-tenant organization workspace.
               </p>
            </header>

            <AcceptInvitationSection invitation={loaderData.invitation} />
         </div>
      </AppShellLayout>
   )
}
