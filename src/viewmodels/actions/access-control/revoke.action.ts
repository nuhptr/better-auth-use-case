"use server"

import { revalidatePath } from "next/cache"
import { extractFieldErrors, type AuthActionState } from "@models/auth-forms.model"
import { PERMISSION_CODES } from "@models/permission.model"
import { revokeRoleAssignmentSchema } from "@models/settings.model"
import { prismaPermissionService } from "@services/adapters/permission.adapter"
import { prismaClient } from "@services/adapters/prisma.client"
import { evaluatePermission } from "@services/guards/permission.guard"
import { requireStrictAuthenticatedSession } from "@services/guards/session.guard"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error.mapper"
import { readFormField } from "@viewmodels/mappers/form-data.mapper"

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
         where: { id: parsedInput.data.assignmentId },
         select: {
            id: true,
            role: {
               select: {
                  permissions: {
                     select: { permission: { select: { code: true } } },
                  },
               },
            },
         },
      })

      if (!targetAssignment) {
         return { status: "error", message: "That role assignment could not be found." }
      }

      const grantsAccessControlManage = targetAssignment.role.permissions.some(
         (rolePermission) =>
            rolePermission.permission.code === PERMISSION_CODES.ACCESS_CONTROL_MANAGE
      )

      if (grantsAccessControlManage) {
         const remainingAdminAssignmentCount = await prismaClient.userAccessRole.count({
            where: {
               id: { not: targetAssignment.id },
               role: {
                  permissions: {
                     some: { permission: { code: PERMISSION_CODES.ACCESS_CONTROL_MANAGE } },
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

      return { status: "success", message: "Role assignment revoked." }
   } catch (caughtError) {
      const mappedError = mapAuthErrorMessage(caughtError)

      return { status: "error", message: mappedError.message }
   }
}
