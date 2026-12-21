"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import { extractFieldErrors, type AuthActionState } from "@models/auth-forms.model"
import { PERMISSION_CODES } from "@models/permission.model"
import { changePasswordSchema } from "@models/settings.model"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { evaluatePermission } from "@services/guards/permission.guard"
import { requireStrictAuthenticatedSession } from "@services/guards/session.guard"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error.mapper"
import { readBooleanFormField, readFormField } from "@viewmodels/mappers/form-data.mapper"

/**
 * Server Action ViewModel for changing the authenticated user's credential
 * password with current-password verification and optional revocation of other
 * active sessions. Enforces `security:manage` via PBAC.
 */
export async function changePasswordAction(
   previousState: AuthActionState,
   formData: FormData
): Promise<AuthActionState> {
   void previousState

   await requireStrictAuthenticatedSession()
   const guardResult = await evaluatePermission(PERMISSION_CODES.SECURITY_MANAGE)

   if (!guardResult.authorized) {
      return {
         status: "error",
         message: "You do not have permission to manage account security.",
      }
   }

   const parsedInput = changePasswordSchema.safeParse({
      currentPassword: readFormField(formData, "currentPassword"),
      newPassword: readFormField(formData, "newPassword"),
      confirmPassword: readFormField(formData, "confirmPassword"),
      revokeOtherSessions: readBooleanFormField(formData, "revokeOtherSessions"),
   })

   if (!parsedInput.success) {
      return {
         status: "error",
         message: "Please fix the highlighted password fields before continuing.",
         fieldErrors: extractFieldErrors(parsedInput.error),
      }
   }

   const requestHeaders = await headers()

   try {
      await betterAuthInstance.api.changePassword({
         body: {
            currentPassword: parsedInput.data.currentPassword,
            newPassword: parsedInput.data.newPassword,
            revokeOtherSessions: parsedInput.data.revokeOtherSessions,
         },
         headers: requestHeaders,
      })

      revalidatePath("/settings")

      return {
         status: "success",
         message: parsedInput.data.revokeOtherSessions
            ? "Your password has been updated and other active sessions were signed out."
            : "Your password has been updated.",
      }
   } catch (caughtError) {
      const mappedError = mapAuthErrorMessage(caughtError)

      return {
         status: "error",
         message: mappedError.message,
      }
   }
}
