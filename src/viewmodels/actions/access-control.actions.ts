"use server"

import { revalidatePath } from "next/cache"
import { extractFieldErrors, type AuthActionState } from "@models/auth-forms.model"
import { PERMISSION_CATALOG, PERMISSION_CODES, type PermissionCode } from "@models/permission.model"
import { assignRoleSchema, revokeRoleAssignmentSchema } from "@models/settings.model"
import { prismaPermissionService } from "@services/adapters/permission.adapter"
import { prismaClient } from "@services/adapters/prisma.client"
import { evaluatePermission } from "@services/guards/permission.guard"
import { requireStrictAuthenticatedSession } from "@services/guards/session.guard"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error.mapper"

interface StarterAccessRoleBlueprint {
   readonly name: string
   readonly description: string
   readonly permissionCodes: readonly PermissionCode[]
}

const SECURITY_ADMINISTRATOR_ROLE_NAME = "Security Administrator"

const STARTER_ACCESS_ROLES: readonly StarterAccessRoleBlueprint[] = [
   {
      name: "Standard Member",
      description:
         "Self-service access to personal profile settings, security controls, sessions, and organization reading.",
      permissionCodes: [
         PERMISSION_CODES.PROFILE_READ,
         PERMISSION_CODES.PROFILE_UPDATE,
         PERMISSION_CODES.SECURITY_MANAGE,
         PERMISSION_CODES.SESSIONS_MANAGE,
         PERMISSION_CODES.ORGANIZATION_READ,
      ],
   },
   {
      name: "Workspace Coordinator",
      description:
         "Creates and manages multi-tenant organization workspaces, member invitations, and read-only access-control inspection.",
      permissionCodes: [
         PERMISSION_CODES.PROFILE_READ,
         PERMISSION_CODES.PROFILE_UPDATE,
         PERMISSION_CODES.SECURITY_MANAGE,
         PERMISSION_CODES.SESSIONS_MANAGE,
         PERMISSION_CODES.ACCESS_CONTROL_READ,
         PERMISSION_CODES.ORGANIZATION_CREATE,
         PERMISSION_CODES.ORGANIZATION_READ,
         PERMISSION_CODES.ORGANIZATION_MEMBERS_INVITE,
         PERMISSION_CODES.ORGANIZATION_MEMBERS_MANAGE,
      ],
   },
   {
      name: SECURITY_ADMINISTRATOR_ROLE_NAME,
      description:
         "Full granular permission set including access-control role management across users and workspaces.",
      permissionCodes: PERMISSION_CATALOG.map((permissionDefinition) => permissionDefinition.code),
   },
]

/**
 * Safely reads a string field from a submitted FormData payload.
 */
function readFormField(formData: FormData, fieldName: string): string {
   const rawValue = formData.get(fieldName)

   return typeof rawValue === "string" ? rawValue : ""
}

/**
 * Server Action ViewModel that idempotently seeds the granular permission
 * catalog and starter PBAC access roles (`Standard Member`, `Workspace
 * Coordinator`, `Security Administrator`). Bootstrapping `Security
 * Administrator` onto the caller is strictly permitted only when zero global
 * `UserAccessRole` assignments exist system-wide; once any assignment exists,
 * `access-control:manage` is enforced.
 */
export async function seedDefaultAccessRolesAction(
   previousState: AuthActionState,
   formData: FormData
): Promise<AuthActionState> {
   void previousState
   void formData

   const sessionSnapshot = await requireStrictAuthenticatedSession()
   const globalAssignmentCount = await prismaClient.userAccessRole.count()

   if (globalAssignmentCount > 0) {
      const guardResult = await evaluatePermission(PERMISSION_CODES.ACCESS_CONTROL_MANAGE)

      if (!guardResult.authorized) {
         return {
            status: "error",
            message: "You do not have permission to seed or sync access-control roles.",
         }
      }
   }

   try {
      const permissionIdByCode = new Map<PermissionCode, string>()

      for (const permissionDefinition of PERMISSION_CATALOG) {
         const persistedPermission = await prismaClient.permission.upsert({
            where: {
               code: permissionDefinition.code,
            },
            update: {
               description: permissionDefinition.description,
            },
            create: {
               code: permissionDefinition.code,
               description: permissionDefinition.description,
            },
         })

         permissionIdByCode.set(permissionDefinition.code, persistedPermission.id)
      }

      let securityAdministratorRoleId: string | null = null

      for (const roleBlueprint of STARTER_ACCESS_ROLES) {
         const persistedRole = await prismaClient.accessRole.upsert({
            where: {
               name: roleBlueprint.name,
            },
            update: {
               description: roleBlueprint.description,
            },
            create: {
               name: roleBlueprint.name,
               description: roleBlueprint.description,
            },
         })

         if (roleBlueprint.name === SECURITY_ADMINISTRATOR_ROLE_NAME) {
            securityAdministratorRoleId = persistedRole.id
         }

         for (const permissionCode of roleBlueprint.permissionCodes) {
            const permissionId = permissionIdByCode.get(permissionCode)

            if (!permissionId) {
               continue
            }

            await prismaClient.accessRolePermission.upsert({
               where: {
                  roleId_permissionId: {
                     roleId: persistedRole.id,
                     permissionId,
                  },
               },
               update: {},
               create: {
                  roleId: persistedRole.id,
                  permissionId,
               },
            })
         }
      }

      let bootstrappedCaller = false

      if (globalAssignmentCount === 0 && securityAdministratorRoleId) {
         await prismaPermissionService.assignRoleToUser(
            sessionSnapshot.user.id,
            securityAdministratorRoleId,
            null
         )
         bootstrappedCaller = true
      }

      revalidatePath("/admin/access-control")
      revalidatePath("/dashboard")

      return {
         status: "success",
         message: bootstrappedCaller
            ? "Seeded granular permissions and starter roles, and assigned Security Administrator to your account."
            : "Granular permissions and starter access roles are synced.",
      }
   } catch (caughtError) {
      const mappedError = mapAuthErrorMessage(caughtError)

      return {
         status: "error",
         message: mappedError.message,
      }
   }
}

/**
 * Server Action ViewModel for assigning a PBAC access role to a user globally
 * or within a specific organization workspace. Enforces a non-cached session
 * and `access-control:manage` via `evaluatePermission`.
 */
export async function assignRoleAction(
   previousState: AuthActionState,
   formData: FormData
): Promise<AuthActionState> {
   void previousState

   await requireStrictAuthenticatedSession()
   const guardResult = await evaluatePermission(PERMISSION_CODES.ACCESS_CONTROL_MANAGE)

   if (!guardResult.authorized) {
      return {
         status: "error",
         message: "You do not have permission to assign access-control roles.",
      }
   }

   const rawOrganizationId = readFormField(formData, "organizationId").trim()
   const parsedInput = assignRoleSchema.safeParse({
      userId: readFormField(formData, "userId"),
      roleId: readFormField(formData, "roleId"),
      organizationId: rawOrganizationId.length > 0 ? rawOrganizationId : undefined,
   })

   if (!parsedInput.success) {
      return {
         status: "error",
         message: "Please select a valid user and access role before assigning.",
         fieldErrors: extractFieldErrors(parsedInput.error),
      }
   }

   try {
      await prismaPermissionService.assignRoleToUser(
         parsedInput.data.userId,
         parsedInput.data.roleId,
         parsedInput.data.organizationId ?? null
      )

      revalidatePath("/admin/access-control")

      return {
         status: "success",
         message: "Access role assigned successfully.",
      }
   } catch (caughtError) {
      const mappedError = mapAuthErrorMessage(caughtError)

      return {
         status: "error",
         message: mappedError.message,
      }
   }
}

/**
 * Server Action ViewModel for revoking an existing PBAC user-to-role
 * assignment by identifier. Enforces a non-cached session,
 * `access-control:manage` via `evaluatePermission`, and prevents revoking the
 * last remaining system-wide `access-control:manage` assignment.
 */
export async function revokeRoleAssignmentAction(
   previousState: AuthActionState,
   formData: FormData
): Promise<AuthActionState> {
   void previousState

   await requireStrictAuthenticatedSession()
   const guardResult = await evaluatePermission(PERMISSION_CODES.ACCESS_CONTROL_MANAGE)

   if (!guardResult.authorized) {
      return {
         status: "error",
         message: "You do not have permission to revoke access-control roles.",
      }
   }

   const parsedInput = revokeRoleAssignmentSchema.safeParse({
      assignmentId: readFormField(formData, "assignmentId"),
   })

   if (!parsedInput.success) {
      return {
         status: "error",
         message: "Unable to identify which role assignment to revoke.",
         fieldErrors: extractFieldErrors(parsedInput.error),
      }
   }

   try {
      const targetAssignment = await prismaClient.userAccessRole.findUnique({
         where: {
            id: parsedInput.data.assignmentId,
         },
         select: {
            id: true,
            role: {
               select: {
                  permissions: {
                     select: {
                        permission: {
                           select: {
                              code: true,
                           },
                        },
                     },
                  },
               },
            },
         },
      })

      if (!targetAssignment) {
         return {
            status: "error",
            message: "That role assignment could not be found.",
         }
      }

      const grantsAccessControlManage = targetAssignment.role.permissions.some(
         (rolePermission) =>
            rolePermission.permission.code === PERMISSION_CODES.ACCESS_CONTROL_MANAGE
      )

      if (grantsAccessControlManage) {
         const remainingAdminAssignmentCount = await prismaClient.userAccessRole.count({
            where: {
               id: {
                  not: targetAssignment.id,
               },
               role: {
                  permissions: {
                     some: {
                        permission: {
                           code: PERMISSION_CODES.ACCESS_CONTROL_MANAGE,
                        },
                     },
                  },
               },
            },
         })

         if (remainingAdminAssignmentCount === 0) {
            return {
               status: "error",
               message:
                  "Cannot revoke the last remaining assignment granting access-control management.",
            }
         }
      }

      await prismaPermissionService.revokeRoleFromUser(parsedInput.data.assignmentId)

      revalidatePath("/admin/access-control")

      return {
         status: "success",
         message: "Role assignment revoked.",
      }
   } catch (caughtError) {
      const mappedError = mapAuthErrorMessage(caughtError)

      return {
         status: "error",
         message: mappedError.message,
      }
   }
}
