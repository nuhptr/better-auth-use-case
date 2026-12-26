import { createServerFn } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"
import { extractFieldErrors, resetPasswordSchema, type AuthActionState } from "@models/auth-forms"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error"
import { readFormField } from "@viewmodels/mappers/form-data"

/**
 * Server function ViewModel for completing a password reset using a one-time
 * reset token and a confirmed new password.
 */
export const resetPasswordAction = createServerFn({ method: "POST" })
   .validator((formData: FormData) => formData)
   .handler(async ({ data: formData }): Promise<AuthActionState> => {
      const parsedInput = resetPasswordSchema.safeParse({
         token: readFormField(formData, "token"),
         newPassword: readFormField(formData, "newPassword"),
         confirmPassword: readFormField(formData, "confirmPassword"),
      })

      if (!parsedInput.success) {
         return {
            status: "error",
            message: "Please fix the highlighted fields before resetting your password.",
            fieldErrors: extractFieldErrors(parsedInput.error),
         }
      }

      const requestHeaders = getRequestHeaders()

      try {
         await betterAuthInstance.api.resetPassword({
            body: {
               newPassword: parsedInput.data.newPassword,
               token: parsedInput.data.token,
            },
            headers: requestHeaders,
         })

         return {
            status: "success",
            message: "Your password has been updated. You can now sign in with your new password.",
         }
      } catch (caughtError) {
         const mappedError = mapAuthErrorMessage(caughtError)

         return {
            status: "error",
            message: mappedError.message,
         }
      }
   })
