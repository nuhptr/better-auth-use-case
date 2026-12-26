import { createServerFn } from "@tanstack/react-start"
import type {
   OrganizationInvitationSummary,
   OrganizationMemberSummary,
   OrganizationSummary,
   OrganizationWorkspaceSnapshot,
} from "@models/organization"
import { hasPermission, PERMISSION_CODES, type PermissionCode } from "@models/permission"
import { prismaPermissionService } from "@services/adapters/permission"
import { prismaClient } from "@services/adapters/prisma.server"
import { requireAuthenticatedSession } from "@services/guards/session"

/**
 * Serialized loader payload for the protected multi-tenant organizations
 * workspace route.
 */
export interface OrganizationsLoaderData {
   readonly workspaceSnapshot: OrganizationWorkspaceSnapshot
   readonly grantedPermissions: readonly PermissionCode[]
}

/**
 * Server-side route loader resolving the authenticated user's organization
 * memberships, active workspace context, organization-scoped PBAC permissions,
 * and authorized member and invitation lists.
 */
export const getOrganizationsLoader = createServerFn({ method: "GET" }).handler(
   async (): Promise<OrganizationsLoaderData> => {
      const sessionSnapshot = await requireAuthenticatedSession()
      const [persistedSession, userMemberships] = await Promise.all([
         prismaClient.session.findUnique({
            where: { id: sessionSnapshot.session.sessionId },
            select: { activeOrganizationId: true },
         }),
         prismaClient.member.findMany({
            where: { userId: sessionSnapshot.user.id },
            include: { organization: true },
            orderBy: { createdAt: "asc" },
         }),
      ])

      const organizations: OrganizationSummary[] = userMemberships.map((membershipRecord) => ({
         id: membershipRecord.organization.id,
         name: membershipRecord.organization.name,
         slug: membershipRecord.organization.slug,
         memberRole: membershipRecord.role,
         createdAt: membershipRecord.organization.createdAt.toISOString(),
      }))

      const persistedActiveId = persistedSession?.activeOrganizationId ?? null
      const hasPersistedMembership =
         persistedActiveId !== null &&
         organizations.some((organizationItem) => organizationItem.id === persistedActiveId)
      const activeOrganizationId = hasPersistedMembership
         ? persistedActiveId
         : (organizations[0]?.id ?? null)

      const grantedPermissionSet = await prismaPermissionService.getUserPermissions(
         sessionSnapshot.user.id,
         activeOrganizationId ?? undefined
      )

      const canReadMembers =
         activeOrganizationId !== null &&
         hasPermission(grantedPermissionSet, PERMISSION_CODES.ORGANIZATION_READ)
      const canViewInvitations =
         activeOrganizationId !== null &&
         (hasPermission(grantedPermissionSet, PERMISSION_CODES.ORGANIZATION_MEMBERS_INVITE) ||
            hasPermission(grantedPermissionSet, PERMISSION_CODES.ORGANIZATION_MEMBERS_MANAGE))

      const [activeMemberRecords, activeInvitationRecords] = await Promise.all([
         canReadMembers
            ? prismaClient.member.findMany({
                 where: { organizationId: activeOrganizationId },
                 include: { user: true },
                 orderBy: { createdAt: "asc" },
              })
            : Promise.resolve([]),
         canViewInvitations
            ? prismaClient.invitation.findMany({
                 where: { organizationId: activeOrganizationId },
                 include: { organization: true },
                 orderBy: { createdAt: "desc" },
              })
            : Promise.resolve([]),
      ])

      return {
         workspaceSnapshot: {
            activeOrganizationId,
            organizations,
            activeMembers: activeMemberRecords.map((memberRecord): OrganizationMemberSummary => ({
               id: memberRecord.id,
               userId: memberRecord.userId,
               userName: memberRecord.user.name,
               userEmail: memberRecord.user.email,
               role: memberRecord.role,
               createdAt: memberRecord.createdAt.toISOString(),
            })),
            activeInvitations: activeInvitationRecords.map(
               (invitationRecord): OrganizationInvitationSummary => ({
                  id: invitationRecord.id,
                  organizationId: invitationRecord.organizationId,
                  organizationName: invitationRecord.organization.name,
                  email: invitationRecord.email,
                  role: invitationRecord.role ?? "member",
                  status: invitationRecord.status,
                  expiresAt: invitationRecord.expiresAt.toISOString(),
               })
            ),
         },
         grantedPermissions: Array.from(grantedPermissionSet),
      }
   }
)
