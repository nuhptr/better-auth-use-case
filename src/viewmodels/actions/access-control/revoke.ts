import { createServerFn } from "@tanstack/react-start"
import { extractFieldErrors, type AuthActionState } from "@models/auth-forms"
import { PERMISSION_CODES } from "@models/permission"
import { revokeRoleAssignmentSchema } from "@models/settings"
import { prismaPermissionService } from "@services/adapters/permission"
import { prismaClient } from "@services/adapters/prisma.server"
import { evaluatePermission } from "@services/guards/permission"
import { requireStrictAuthenticatedSession } from "@services/guards/session"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error"
import { readFormField } from "@viewmodels/mappers/form-data"

/**
 * Server function ViewModel for revoking an existing PBAC user-to-role
 * assignment by identifier. Enforces a non-cached session,
 * `access-control:manage` via `evaluatePermission`, and prevents revoking the
 * last remaining system-wide `access-control:manage` assignment.
 */
export const revokeRoleAssignmentAction = createServerFn({ method: "POST" })
   .validator((formData: FormData) => formData)
   .handler(async ({ data: formData }): Promise<AuthActionState> => {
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

         return { status: "success", message: "Role assignment revoked." }
      } catch (caughtError) {
         const mappedError = mapAuthErrorMessage(caughtError)

         return { status: "error", message: mappedError.message }
      }
   })
