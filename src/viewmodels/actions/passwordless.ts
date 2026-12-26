import { createServerFn } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"
import { extractFieldErrors, type AuthActionState } from "@models/auth-forms"
import { magicLinkSignInSchema } from "@models/organization"
import { sanitizeCallbackUrl } from "@models/routes"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { readFormField } from "@viewmodels/mappers/form-data"

/**
 * Server function ViewModel for initiating a passwordless Magic Link sign-in
 * email. Sanitizes the optional callback URL and always returns a generic
 * confirmation message so account existence is never leaked.
 */
export const sendMagicLinkAction = createServerFn({ method: "POST" })
   .validator((formData: FormData) => formData)
   .handler(async ({ data: formData }): Promise<AuthActionState> => {
      const rawCallbackUrl = readFormField(formData, "callbackUrl").trim()
      const parsedInput = magicLinkSignInSchema.safeParse({
         email: readFormField(formData, "email"),
         callbackUrl: rawCallbackUrl.length > 0 ? rawCallbackUrl : undefined,
      })

      if (!parsedInput.success) {
         return {
            status: "error",
            message: "Please enter a valid email address to receive a magic sign-in link.",
            fieldErrors: extractFieldErrors(parsedInput.error),
         }
      }

      const safeCallbackUrl = sanitizeCallbackUrl(parsedInput.data.callbackUrl)
      const requestHeaders = getRequestHeaders()

      try {
         await betterAuthInstance.api.signInMagicLink({
            body: {
               email: parsedInput.data.email,
               callbackURL: safeCallbackUrl,
            },
            headers: requestHeaders,
         })
      } catch (magicLinkError: unknown) {
         const errorMessage =
            magicLinkError instanceof Error ? magicLinkError.message : String(magicLinkError)

         console.error("[sendMagicLinkAction] Failed to initiate magic sign-in link", {
            errorMessage,
         })
      }

      return {
         status: "success",
         message:
            "If an account is eligible for that email address, we have sent a magic sign-in link.",
         emailHint: parsedInput.data.email,
      }
   })
