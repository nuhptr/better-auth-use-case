"use server"

import { revalidatePath } from "next/cache"
import {
   SECURITY_ADMINISTRATOR_ROLE_NAME,
   STARTER_ACCESS_ROLES,
} from "@models/access-control-defaults.model"
import type { AuthActionState } from "@models/auth-forms.model"
import { PERMISSION_CATALOG, PERMISSION_CODES, type PermissionCode } from "@models/permission.model"
import { prismaPermissionService } from "@services/adapters/permission.adapter"
import { prismaClient } from "@services/adapters/prisma.client"
import { evaluatePermission } from "@services/guards/permission.guard"
import { requireStrictAuthenticatedSession } from "@services/guards/session.guard"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error.mapper"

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
            where: { code: permissionDefinition.code },
            update: { description: permissionDefinition.description },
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
            where: { name: roleBlueprint.name },
            update: { description: roleBlueprint.description },
            create: { name: roleBlueprint.name, description: roleBlueprint.description },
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
               where: { roleId_permissionId: { roleId: persistedRole.id, permissionId } },
               update: {},
               create: { roleId: persistedRole.id, permissionId },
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

      return { status: "error", message: mappedError.message }
   }
}
