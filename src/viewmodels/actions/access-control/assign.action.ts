"use server"

import { revalidatePath } from "next/cache"
import { extractFieldErrors, type AuthActionState } from "@models/auth-forms.model"
import { PERMISSION_CODES } from "@models/permission.model"
import { assignRoleSchema } from "@models/settings.model"
import { prismaPermissionService } from "@services/adapters/permission.adapter"
import { evaluatePermission } from "@services/guards/permission.guard"
import { requireStrictAuthenticatedSession } from "@services/guards/session.guard"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error.mapper"
import { readFormField } from "@viewmodels/mappers/form-data.mapper"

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
