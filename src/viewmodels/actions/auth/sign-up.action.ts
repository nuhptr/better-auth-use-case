"use server"

import { headers } from "next/headers"
import { extractFieldErrors, signUpSchema, type AuthActionState } from "@models/auth-forms.model"
import { DEFAULT_SIGN_IN_REDIRECT } from "@models/routes.model"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error.mapper"
import { readFormField } from "@viewmodels/mappers/form-data.mapper"

/**
 * Server Action ViewModel for registering a new user with email and password.
 * Validates input via Zod v4, triggers Better Auth registration and outbound
 * verification email delivery, and returns accessible status feedback.
 */
export async function signUpWithEmailAction(
   previousState: AuthActionState,
   formData: FormData
): Promise<AuthActionState> {
   void previousState

   const parsedInput = signUpSchema.safeParse({
      name: readFormField(formData, "name"),
      email: readFormField(formData, "email"),
      password: readFormField(formData, "password"),
      confirmPassword: readFormField(formData, "confirmPassword"),
   })

   if (!parsedInput.success) {
      return {
         status: "error",
         message: "Please fix the highlighted fields before continuing.",
         fieldErrors: extractFieldErrors(parsedInput.error),
      }
   }

   const requestHeaders = await headers()

   try {
      await betterAuthInstance.api.signUpEmail({
         body: {
            name: parsedInput.data.name,
            email: parsedInput.data.email,
            password: parsedInput.data.password,
            callbackURL: DEFAULT_SIGN_IN_REDIRECT,
         },
         headers: requestHeaders,
      })

      return {
         status: "success",
         message: "Account created. Check your inbox for a verification link before signing in.",
         requiresVerification: true,
         emailHint: parsedInput.data.email,
      }
   } catch (caughtError) {
      const mappedError = mapAuthErrorMessage(caughtError)

      return {
         status: "error",
         message: mappedError.message,
         requiresVerification: mappedError.requiresVerification,
         emailHint: parsedInput.data.email,
      }
   }
}
