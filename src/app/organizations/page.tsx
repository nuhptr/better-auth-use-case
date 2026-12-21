import type { Metadata } from "next"
import type {
   OrganizationInvitationSummary,
   OrganizationMemberSummary,
   OrganizationSummary,
   OrganizationWorkspaceSnapshot,
} from "@models/organization.model"
import { hasPermission, PERMISSION_CODES } from "@models/permission.model"
import { prismaPermissionService } from "@services/adapters/permission.adapter"
import { prismaClient } from "@services/adapters/prisma.client"
import { requireAuthenticatedSession } from "@services/guards/session.guard"
import { AppShellLayout } from "@views/layouts/app-shell-layout"
import { OrganizationsSection } from "@views/sections/organizations-section"

/**
 * Metadata for the protected multi-tenant organizations workspace route.
 */
export const metadata: Metadata = {
   title: "Organizations | Better Auth Use Case",
   description:
      "Create multi-tenant organization workspaces, switch active context, and manage team members and invitations.",
}

/**
 * Thin App Router Server Component loading the authenticated user's
 * organizations, active workspace context from the persisted session, active
 * members and invitations, and organization-scoped PBAC permissions.
 */
export default async function OrganizationsPage() {
   const sessionSnapshot = await requireAuthenticatedSession()

   const [persistedSession, userMemberships] = await Promise.all([
      prismaClient.session.findUnique({
         where: {
            id: sessionSnapshot.session.sessionId,
         },
         select: {
            activeOrganizationId: true,
         },
      }),
      prismaClient.member.findMany({
         where: {
            userId: sessionSnapshot.user.id,
         },
         include: {
            organization: true,
         },
         orderBy: {
            createdAt: "asc",
         },
      }),
   ])

   const organizations: OrganizationSummary[] = userMemberships.map((membershipRecord) => ({
      id: membershipRecord.organization.id,
      name: membershipRecord.organization.name,
      slug: membershipRecord.organization.slug,
      memberRole: membershipRecord.role,
      createdAt: membershipRecord.organization.createdAt.toISOString(),
   }))

   const persistedActiveOrganizationId = persistedSession?.activeOrganizationId ?? null
   const hasPersistedActiveMembership =
      persistedActiveOrganizationId !== null &&
      organizations.some(
         (organizationItem) => organizationItem.id === persistedActiveOrganizationId
      )

   const effectiveActiveOrganizationId = hasPersistedActiveMembership
      ? persistedActiveOrganizationId
      : (organizations[0]?.id ?? null)

   const grantedPermissionSet = await prismaPermissionService.getUserPermissions(
      sessionSnapshot.user.id,
      effectiveActiveOrganizationId ?? undefined
   )

   const canReadOrganizationMembers =
      effectiveActiveOrganizationId !== null &&
      hasPermission(grantedPermissionSet, PERMISSION_CODES.ORGANIZATION_READ)

   const canViewOrganizationInvitations =
      effectiveActiveOrganizationId !== null &&
      (hasPermission(grantedPermissionSet, PERMISSION_CODES.ORGANIZATION_MEMBERS_INVITE) ||
         hasPermission(grantedPermissionSet, PERMISSION_CODES.ORGANIZATION_MEMBERS_MANAGE))

   const [activeMemberRecords, activeInvitationRecords] = await Promise.all([
      canReadOrganizationMembers
         ? prismaClient.member.findMany({
              where: {
                 organizationId: effectiveActiveOrganizationId,
              },
              include: {
                 user: true,
              },
              orderBy: {
                 createdAt: "asc",
              },
           })
         : Promise.resolve([]),
      canViewOrganizationInvitations
         ? prismaClient.invitation.findMany({
              where: {
                 organizationId: effectiveActiveOrganizationId,
              },
              include: {
                 organization: true,
              },
              orderBy: {
                 createdAt: "desc",
              },
           })
         : Promise.resolve([]),
   ])

   const activeMembers: OrganizationMemberSummary[] = activeMemberRecords.map((memberRecord) => ({
      id: memberRecord.id,
      userId: memberRecord.userId,
      userName: memberRecord.user.name,
      userEmail: memberRecord.user.email,
      role: memberRecord.role,
      createdAt: memberRecord.createdAt.toISOString(),
   }))

   const activeInvitations: OrganizationInvitationSummary[] = activeInvitationRecords.map(
      (invitationRecord) => ({
         id: invitationRecord.id,
         organizationId: invitationRecord.organizationId,
         organizationName: invitationRecord.organization.name,
         email: invitationRecord.email,
         role: invitationRecord.role ?? "member",
         status: invitationRecord.status,
         expiresAt: invitationRecord.expiresAt.toISOString(),
      })
   )

   const workspaceSnapshot: OrganizationWorkspaceSnapshot = {
      activeOrganizationId: effectiveActiveOrganizationId,
      organizations,
      activeMembers,
      activeInvitations,
   }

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
               workspaceSnapshot={workspaceSnapshot}
               grantedPermissions={Array.from(grantedPermissionSet)}
            />
         </div>
      </AppShellLayout>
   )
}
