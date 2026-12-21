import type { Metadata } from "next"
import { hasPermission, PERMISSION_CODES } from "@models/permission.model"
import type { AccessControlUserSummary } from "@models/settings.model"
import { prismaPermissionService } from "@services/adapters/permission.adapter"
import { prismaClient } from "@services/adapters/prisma.client"
import { requireAuthenticatedSession } from "@services/guards/session.guard"
import { AppShellLayout } from "@views/layouts/app-shell-layout"
import { AccessControlSection } from "@views/sections/access-control-section"

/**
 * Metadata for the protected PBAC Access Control administration route.
 */
export const metadata: Metadata = {
   title: "Access Control | Better Auth Use Case",
   description:
      "Inspect granular PBAC permissions, seed starter roles, and manage user role assignments.",
}

/**
 * Thin App Router Server Component enforcing an authenticated session,
 * resolving effective permissions before conditionally querying persisted roles
 * and workspace users when `access-control:read` is granted, and rendering
 * AccessControlSection inside AppShellLayout.
 */
export default async function AccessControlPage() {
   const sessionSnapshot = await requireAuthenticatedSession()

   const [grantedPermissionSet, assignmentCount] = await Promise.all([
      prismaPermissionService.getUserPermissions(sessionSnapshot.user.id),
      prismaClient.userAccessRole.count(),
   ])

   const hasAnyAssignments = assignmentCount > 0
   const canBootstrapAccessControl = !hasAnyAssignments
   const canReadAccessControl = hasPermission(
      grantedPermissionSet,
      PERMISSION_CODES.ACCESS_CONTROL_READ
   )

   const [roles, userRecords] = canReadAccessControl
      ? await Promise.all([
           prismaPermissionService.listRolesWithPermissions(),
           prismaClient.user.findMany({
              orderBy: {
                 createdAt: "asc",
              },
              include: {
                 accessRoles: {
                    include: {
                       role: true,
                    },
                    orderBy: {
                       assignedAt: "asc",
                    },
                 },
              },
           }),
        ])
      : [[], []]

   const users: readonly AccessControlUserSummary[] = userRecords.map((userRecord) => ({
      id: userRecord.id,
      name: userRecord.name,
      email: userRecord.email,
      assignments: userRecord.accessRoles.map((roleAssignment) => ({
         assignmentId: roleAssignment.id,
         roleId: roleAssignment.roleId,
         roleName: roleAssignment.role.name,
         organizationId: roleAssignment.organizationId,
      })),
   }))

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
               grantedPermissions={Array.from(grantedPermissionSet)}
               roles={roles}
               users={users}
               canBootstrapAccessControl={canBootstrapAccessControl}
            />
         </div>
      </AppShellLayout>
   )
}
