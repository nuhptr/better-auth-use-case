import { createServerFn } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"
import { extractFieldErrors, type AuthActionState } from "@models/auth-forms"
import { PERMISSION_CODES } from "@models/permission"
import { changePasswordSchema } from "@models/settings"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { evaluatePermission } from "@services/guards/permission"
import { requireStrictAuthenticatedSession } from "@services/guards/session"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error"
import { readBooleanFormField, readFormField } from "@viewmodels/mappers/form-data"

/**
 * Server function ViewModel for changing the authenticated user's credential
 * password with current-password verification and optional revocation of other
 * active sessions. Enforces a strict non-cached session and `security:manage`
 * via PBAC.
 */
export const changePasswordAction = createServerFn({ method: "POST" })
   .validator((formData: FormData) => formData)
   .handler(async ({ data: formData }): Promise<AuthActionState> => {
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

      const requestHeaders = getRequestHeaders()

      try {
         await betterAuthInstance.api.changePassword({
            body: {
               currentPassword: parsedInput.data.currentPassword,
               newPassword: parsedInput.data.newPassword,
               revokeOtherSessions: parsedInput.data.revokeOtherSessions,
            },
            headers: requestHeaders,
         })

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
   })
