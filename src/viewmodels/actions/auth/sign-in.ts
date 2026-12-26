import { redirect } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"
import { extractFieldErrors, signInSchema, type AuthActionState } from "@models/auth-forms"
import { SIGN_IN_PATH, TWO_FACTOR_PATH, sanitizeCallbackUrl } from "@models/routes"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error"
import { readFormField } from "@viewmodels/mappers/form-data"

/**
 * Detects whether a Better Auth credential sign-in response requires an
 * intermediate two-factor verification challenge before completing login.
 */
function hasTwoFactorRedirect(signInResponse: unknown): boolean {
   if (typeof signInResponse !== "object" || signInResponse === null) {
      return false
   }

   return (
      "twoFactorRedirect" in signInResponse &&
      Boolean((signInResponse as { readonly twoFactorRedirect?: unknown }).twoFactorRedirect)
   )
}

/**
 * Server function ViewModel for authenticating a user with email and password.
 * Redirects to `/auth/two-factor` when two-factor authentication is required,
 * or to the sanitized callback URL (defaulting to `/dashboard`) upon success.
 */
export const signInWithEmailAction = createServerFn({ method: "POST" })
   .validator((formData: FormData) => formData)
   .handler(async ({ data: formData }): Promise<AuthActionState> => {
      const rawCallbackUrl = readFormField(formData, "callbackUrl")
      const parsedInput = signInSchema.safeParse({
         email: readFormField(formData, "email"),
         password: readFormField(formData, "password"),
         callbackUrl: rawCallbackUrl || undefined,
      })

      if (!parsedInput.success) {
         return {
            status: "error",
            message: "Please enter a valid email address and password.",
            fieldErrors: extractFieldErrors(parsedInput.error),
         }
      }

      const sanitizedDestination = sanitizeCallbackUrl(parsedInput.data.callbackUrl)
      const requestHeaders = getRequestHeaders()
      let redirectTarget: string | null = null

      try {
         const signInResponse = await betterAuthInstance.api.signInEmail({
            body: {
               email: parsedInput.data.email,
               password: parsedInput.data.password,
               callbackURL: sanitizedDestination,
            },
            headers: requestHeaders,
         })

         redirectTarget = hasTwoFactorRedirect(signInResponse)
            ? `${TWO_FACTOR_PATH}?callbackUrl=${encodeURIComponent(sanitizedDestination)}`
            : sanitizedDestination
      } catch (caughtError) {
         const mappedError = mapAuthErrorMessage(caughtError)

         return {
            status: "error",
            message: mappedError.message,
            requiresVerification: mappedError.requiresVerification,
            emailHint: parsedInput.data.email,
         }
      }

      throw redirect({ href: redirectTarget })
   })

/**
 * Server function ViewModel for terminating the active Better Auth session,
 * clearing session cookies, and returning the user to the sign-in screen.
 */
export const signOutAction = createServerFn({ method: "POST" }).handler(async (): Promise<void> => {
   const requestHeaders = getRequestHeaders()

   await betterAuthInstance.api.signOut({
      headers: requestHeaders,
   })

   throw redirect({ to: SIGN_IN_PATH })
})
