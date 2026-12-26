import { createServerFn } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"
import { extractFieldErrors, signUpSchema, type AuthActionState } from "@models/auth-forms"
import { DEFAULT_SIGN_IN_REDIRECT } from "@models/routes"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error"
import { readFormField } from "@viewmodels/mappers/form-data"

/**
 * Server function ViewModel for registering a new user with email and password.
 * Validates input via Zod v4, triggers Better Auth registration and outbound
 * verification email delivery, and returns accessible status feedback.
 */
export const signUpWithEmailAction = createServerFn({ method: "POST" })
   .validator((formData: FormData) => formData)
   .handler(async ({ data: formData }): Promise<AuthActionState> => {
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

      const requestHeaders = getRequestHeaders()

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
   })
