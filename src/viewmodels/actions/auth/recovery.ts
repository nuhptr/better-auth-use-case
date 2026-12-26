import { createServerFn } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"
import { ENV } from "varlock/env"
import {
   extractFieldErrors,
   forgotPasswordSchema,
   resendVerificationSchema,
   type AuthActionState,
} from "@models/auth-forms"
import { DEFAULT_SIGN_IN_REDIRECT } from "@models/routes"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { readFormField } from "@viewmodels/mappers/form-data"

/**
 * Server function ViewModel for resending an email verification link to an
 * unverified account without disclosing whether an account exists.
 */
export const resendVerificationEmailAction = createServerFn({ method: "POST" })
   .validator((formData: FormData) => formData)
   .handler(async ({ data: formData }): Promise<AuthActionState> => {
      const parsedInput = resendVerificationSchema.safeParse({
         email: readFormField(formData, "email"),
      })

      if (!parsedInput.success) {
         return {
            status: "error",
            message: "Please enter a valid email address.",
            fieldErrors: extractFieldErrors(parsedInput.error),
         }
      }

      const requestHeaders = getRequestHeaders()

      try {
         await betterAuthInstance.api.sendVerificationEmail({
            body: {
               email: parsedInput.data.email,
               callbackURL: DEFAULT_SIGN_IN_REDIRECT,
            },
            headers: requestHeaders,
         })
      } catch (verificationError: unknown) {
         const errorMessage =
            verificationError instanceof Error
               ? verificationError.message
               : String(verificationError)

         console.error("[resendVerificationEmailAction] Failed to send verification email", {
            errorMessage,
         })
      }

      return {
         status: "success",
         message:
            "If an unverified account exists for that email address, a fresh verification link has been sent.",
         emailHint: parsedInput.data.email,
      }
   })

/**
 * Server function ViewModel for initiating a time-limited password reset flow.
 * Always returns a non-leaking confirmation message after input validation so
 * callers cannot enumerate registered email addresses.
 */
export const requestPasswordResetAction = createServerFn({ method: "POST" })
   .validator((formData: FormData) => formData)
   .handler(async ({ data: formData }): Promise<AuthActionState> => {
      const parsedInput = forgotPasswordSchema.safeParse({
         email: readFormField(formData, "email"),
      })

      if (!parsedInput.success) {
         return {
            status: "error",
            message: "Please enter a valid email address.",
            fieldErrors: extractFieldErrors(parsedInput.error),
         }
      }

      const requestHeaders = getRequestHeaders()

      try {
         await betterAuthInstance.api.requestPasswordReset({
            body: {
               email: parsedInput.data.email,
               redirectTo: `${ENV.BETTER_AUTH_URL}/auth/reset-password`,
            },
            headers: requestHeaders,
         })
      } catch (resetPasswordError: unknown) {
         const errorMessage =
            resetPasswordError instanceof Error
               ? resetPasswordError.message
               : String(resetPasswordError)

         console.error("[requestPasswordResetAction] Failed to request password reset", {
            errorMessage,
         })
      }

      return {
         status: "success",
         message: "If an account matches that email address, we have sent a password reset link.",
         emailHint: parsedInput.data.email,
      }
   })
