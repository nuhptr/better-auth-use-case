import { createServerFn } from "@tanstack/react-start"
import type { OrganizationInvitationSummary } from "@models/organization"
import { prismaClient } from "@services/adapters/prisma.server"
import { requireAuthenticatedSession } from "@services/guards/session"

/**
 * Validated input contract for loading a single organization invitation.
 */
export interface InvitationLoaderInput {
   readonly invitationId: string
}

/**
 * Serialized loader payload for the protected organization invitation
 * acceptance route.
 */
export interface InvitationLoaderData {
   readonly invitation: OrganizationInvitationSummary | null
}

/**
 * Server-side route loader enforcing authentication and ownership (matching
 * invited email address) before returning an organization invitation summary.
 */
export const getInvitationLoader = createServerFn({ method: "GET" })
   .validator((input: InvitationLoaderInput) => input)
   .handler(async ({ data }): Promise<InvitationLoaderData> => {
      const sessionSnapshot = await requireAuthenticatedSession()

      const invitationRecord = await prismaClient.invitation.findUnique({
         where: {
            id: data.invitationId,
         },
         include: {
            organization: true,
         },
      })

      const isMatchingInvitedEmail =
         invitationRecord !== null &&
         invitationRecord.email.toLowerCase() === sessionSnapshot.user.email.toLowerCase()

      const invitation: OrganizationInvitationSummary | null =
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

      return { invitation }
   })
