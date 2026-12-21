import {
   DEFAULT_AUTHENTICATED_PERMISSIONS,
   hasPermission,
   isPermissionCode,
   type AccessRoleWithPermissions,
   type PermissionCode,
   type PermissionSet,
   type UserRoleAssignment,
} from "@models/permission.model"
import type { PermissionService } from "@services/ports/permission.port"
import { prismaClient } from "@services/adapters/prisma.client"
import type { PrismaClient } from "../../generated/prisma/client"

/**
 * Concrete Prisma v7 adapter implementing the PermissionService port for
 * granular Permission-Based Access Control (PBAC). Depends on an injected
 * PrismaClient instance to preserve Dependency Inversion and testability.
 */
export class PrismaPermissionAdapter implements PermissionService {
   private readonly databaseClient: PrismaClient

   /**
    * Creates a PrismaPermissionAdapter bound to the supplied PrismaClient.
    */
   constructor(databaseClient: PrismaClient) {
      this.databaseClient = databaseClient
   }

   /**
    * Resolves all effective granular permission codes for a user, combining
    * global assignments with organization-scoped assignments when an
    * organizationId is provided. Falls back to DEFAULT_AUTHENTICATED_PERMISSIONS
    * when the user has no explicit PBAC role assignments persisted yet.
    */
   async getUserPermissions(
      userId: string,
      organizationId?: string | null
   ): Promise<PermissionSet> {
      const normalizedOrganizationId = organizationId ?? null
      const scopeFilter = normalizedOrganizationId
         ? {
              OR: [{ organizationId: null }, { organizationId: normalizedOrganizationId }],
           }
         : {
              organizationId: null,
           }

      const userRoleAssignments = await this.databaseClient.userAccessRole.findMany({
         where: {
            userId,
            ...scopeFilter,
         },
         include: {
            role: {
               include: {
                  permissions: {
                     include: {
                        permission: true,
                     },
                  },
               },
            },
         },
      })

      if (userRoleAssignments.length === 0) {
         return new Set<PermissionCode>(DEFAULT_AUTHENTICATED_PERMISSIONS)
      }

      const grantedPermissionSet = new Set<PermissionCode>()

      for (const roleAssignment of userRoleAssignments) {
         for (const rolePermission of roleAssignment.role.permissions) {
            const candidateCode = rolePermission.permission.code
            if (isPermissionCode(candidateCode)) {
               grantedPermissionSet.add(candidateCode)
            }
         }
      }

      return grantedPermissionSet
   }

   /**
    * Evaluates whether a user holds a specific granular permission code,
    * optionally within the context of an active organization workspace.
    */
   async hasUserPermission(
      userId: string,
      permissionCode: PermissionCode,
      organizationId?: string | null
   ): Promise<boolean> {
      const grantedPermissions = await this.getUserPermissions(userId, organizationId)
      return hasPermission(grantedPermissions, permissionCode)
   }

   /**
    * Retrieves all persisted access roles ordered alphabetically alongside
    * their validated granular permission codes.
    */
   async listRolesWithPermissions(): Promise<readonly AccessRoleWithPermissions[]> {
      const roleRecords = await this.databaseClient.accessRole.findMany({
         orderBy: {
            name: "asc",
         },
         include: {
            permissions: {
               include: {
                  permission: true,
               },
            },
         },
      })

      return roleRecords.map((roleRecord) => {
         const permissionCodes: PermissionCode[] = []

         for (const rolePermission of roleRecord.permissions) {
            const candidateCode = rolePermission.permission.code
            if (isPermissionCode(candidateCode)) {
               permissionCodes.push(candidateCode)
            }
         }

         return {
            id: roleRecord.id,
            name: roleRecord.name,
            description: roleRecord.description,
            permissionCodes,
         }
      })
   }

   /**
    * Assigns an access role to a user globally or within a specific
    * organization workspace. Returns the existing assignment if the same
    * user, role, and organization tuple is already persisted.
    */
   async assignRoleToUser(
      userId: string,
      roleId: string,
      organizationId?: string | null
   ): Promise<UserRoleAssignment> {
      const normalizedOrganizationId = organizationId ?? null

      const existingAssignment = await this.databaseClient.userAccessRole.findFirst({
         where: {
            userId,
            roleId,
            organizationId: normalizedOrganizationId,
         },
      })

      if (existingAssignment) {
         return {
            id: existingAssignment.id,
            userId: existingAssignment.userId,
            roleId: existingAssignment.roleId,
            organizationId: existingAssignment.organizationId,
            assignedAt: existingAssignment.assignedAt,
         }
      }

      const createdAssignment = await this.databaseClient.userAccessRole.create({
         data: {
            userId,
            roleId,
            organizationId: normalizedOrganizationId,
         },
      })

      return {
         id: createdAssignment.id,
         userId: createdAssignment.userId,
         roleId: createdAssignment.roleId,
         organizationId: createdAssignment.organizationId,
         assignedAt: createdAssignment.assignedAt,
      }
   }

   /**
    * Removes a user-to-role assignment by its unique identifier.
    */
   async revokeRoleFromUser(assignmentId: string): Promise<void> {
      await this.databaseClient.userAccessRole.delete({
         where: {
            id: assignmentId,
         },
      })
   }
}

/**
 * Shared singleton PermissionService backed by the application Prisma v7
 * client for use in server-side composition roots and Server Actions.
 */
export const prismaPermissionService: PermissionService = new PrismaPermissionAdapter(prismaClient)
