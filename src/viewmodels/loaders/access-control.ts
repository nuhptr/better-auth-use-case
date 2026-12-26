import { createServerFn } from "@tanstack/react-start"
import {
   hasPermission,
   PERMISSION_CODES,
   type AccessRoleWithPermissions,
   type PermissionCode,
} from "@models/permission"
import type { AccessControlUserSummary } from "@models/settings"
import { prismaPermissionService } from "@services/adapters/permission"
import { prismaClient } from "@services/adapters/prisma.server"
import { requireAuthenticatedSession } from "@services/guards/session"

/**
 * Serialized loader payload for the protected PBAC access-control
 * administration route.
 */
export interface AccessControlLoaderData {
   readonly grantedPermissions: readonly PermissionCode[]
   readonly roles: readonly AccessRoleWithPermissions[]
   readonly users: readonly AccessControlUserSummary[]
   readonly canBootstrapAccessControl: boolean
}

/**
 * Server-side route loader enforcing authentication and server-side PBAC
 * (`access-control:read`) before querying persisted access roles and workspace
 * user assignments.
 */
export const getAccessControlLoader = createServerFn({ method: "GET" }).handler(
   async (): Promise<AccessControlLoaderData> => {
      const sessionSnapshot = await requireAuthenticatedSession()

      const [grantedPermissionSet, assignmentCount] = await Promise.all([
         prismaPermissionService.getUserPermissions(sessionSnapshot.user.id),
         prismaClient.userAccessRole.count(),
      ])

      const canBootstrapAccessControl = assignmentCount === 0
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

      return {
         grantedPermissions: Array.from(grantedPermissionSet),
         roles,
         users,
         canBootstrapAccessControl,
      }
   }
)
