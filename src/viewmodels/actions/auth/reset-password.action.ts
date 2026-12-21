"use server"

import { headers } from "next/headers"
import {
   extractFieldErrors,
   resetPasswordSchema,
   type AuthActionState,
} from "@models/auth-forms.model"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error.mapper"
import { readFormField } from "@viewmodels/mappers/form-data.mapper"

/**
 * Server Action ViewModel for completing a password reset using a one-time
 * reset token and a confirmed new password.
 */
export async function resetPasswordAction(
   previousState: AuthActionState,
   formData: FormData
): Promise<AuthActionState> {
   void previousState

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

   const requestHeaders = await headers()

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
}
