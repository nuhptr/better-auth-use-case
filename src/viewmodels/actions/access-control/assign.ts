import { createServerFn } from "@tanstack/react-start"
import { extractFieldErrors, type AuthActionState } from "@models/auth-forms"
import { PERMISSION_CODES } from "@models/permission"
import { assignRoleSchema } from "@models/settings"
import { prismaPermissionService } from "@services/adapters/permission"
import { evaluatePermission } from "@services/guards/permission"
import { requireStrictAuthenticatedSession } from "@services/guards/session"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error"
import { readFormField } from "@viewmodels/mappers/form-data"

/**
 * Server function ViewModel for assigning a PBAC access role to a user globally
 * or within a specific organization workspace. Enforces a non-cached session
 * and `access-control:manage` via `evaluatePermission`.
 */
export const assignRoleAction = createServerFn({ method: "POST" })
   .validator((formData: FormData) => formData)
   .handler(async ({ data: formData }): Promise<AuthActionState> => {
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
   })
