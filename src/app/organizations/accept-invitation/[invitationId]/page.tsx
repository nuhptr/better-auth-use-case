import type { Metadata } from "next"
import type { OrganizationInvitationSummary } from "@models/organization.model"
import { prismaClient } from "@services/adapters/prisma.client"
import { requireAuthenticatedSession } from "@services/guards/session.guard"
import { AppShellLayout } from "@views/layouts/app-shell-layout"
import { AcceptInvitationSection } from "@views/sections/accept-invitation-section"

/**
 * Metadata for the protected organization invitation acceptance route.
 */
export const metadata: Metadata = {
   title: "Accept Invitation | Better Auth Use Case",
   description: "Review and accept a multi-tenant organization workspace invitation.",
}

/**
 * Dynamic route props provided by Next.js 16 App Router for invitation acceptance.
 */
export interface AcceptInvitationPageProperties {
   readonly params: Promise<{
      readonly invitationId: string
   }>
}

/**
 * Thin App Router Server Component enforcing an authenticated session,
 * resolving the requested organization invitation from Prisma, and rendering
 * `AcceptInvitationSection`.
 */
export default async function AcceptInvitationPage({ params }: AcceptInvitationPageProperties) {
   const sessionSnapshot = await requireAuthenticatedSession()

   const resolvedParameters = await params
   const invitationRecord = await prismaClient.invitation.findUnique({
      where: {
         id: resolvedParameters.invitationId,
      },
      include: {
         organization: true,
      },
   })

   const isMatchingInvitedEmail =
      invitationRecord !== null &&
      invitationRecord.email.toLowerCase() === sessionSnapshot.user.email.toLowerCase()

   const invitationSummary: OrganizationInvitationSummary | null =
      invitationRecord && isMatchingInvitedEmail
         ? {
              id: invitationRecord.id,
              organizationId: invitationRecord.organizationId,
              organizationName: invitationRecord.organization.name,
              email: invitationRecord.email,
              role: invitationRecord.role ?? "member",
              status: invitationRecord.status,
              expiresAt: invitationRecord.expiresAt.toISOString(),
           }
         : null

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

            <AcceptInvitationSection invitation={invitationSummary} />
         </div>
      </AppShellLayout>
   )
}
