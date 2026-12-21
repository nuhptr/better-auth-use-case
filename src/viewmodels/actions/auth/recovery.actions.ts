"use server"

import { headers } from "next/headers"
import { ENV } from "varlock/env"
import {
   extractFieldErrors,
   forgotPasswordSchema,
   resendVerificationSchema,
   type AuthActionState,
} from "@models/auth-forms.model"
import { DEFAULT_SIGN_IN_REDIRECT } from "@models/routes.model"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { readFormField } from "@viewmodels/mappers/form-data.mapper"

/**
 * Server Action ViewModel for resending an email verification link to an
 * unverified account without disclosing whether an account exists.
 */
export async function resendVerificationEmailAction(
   previousState: AuthActionState,
   formData: FormData
): Promise<AuthActionState> {
   void previousState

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

   const requestHeaders = await headers()

   try {
      await betterAuthInstance.api.sendVerificationEmail({
         body: {
            email: parsedInput.data.email,
            callbackURL: DEFAULT_SIGN_IN_REDIRECT,
         },
         headers: requestHeaders,
      })
   } catch {
      // Intentionally swallow account-existence errors so responses remain non-leaking.
   }

   return {
      status: "success",
      message:
         "If an unverified account exists for that email address, a fresh verification link has been sent.",
      emailHint: parsedInput.data.email,
   }
}

/**
 * Server Action ViewModel for initiating a time-limited password reset flow.
 * Always returns a non-leaking confirmation message after input validation so
 * callers cannot enumerate registered email addresses.
 */
export async function requestPasswordResetAction(
   previousState: AuthActionState,
   formData: FormData
): Promise<AuthActionState> {
   void previousState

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

   const requestHeaders = await headers()

   try {
      await betterAuthInstance.api.requestPasswordReset({
         body: {
            email: parsedInput.data.email,
            redirectTo: `${ENV.BETTER_AUTH_URL}/auth/reset-password`,
         },
         headers: requestHeaders,
      })
   } catch {
      // Intentionally return a generic success state to prevent email enumeration.
   }

   return {
      status: "success",
      message: "If an account matches that email address, we have sent a password reset link.",
      emailHint: parsedInput.data.email,
   }
}
