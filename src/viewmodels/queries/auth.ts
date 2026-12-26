import { useMutation } from "@tanstack/react-query"
import { useRouter } from "@tanstack/react-router"
import { sanitizeCallbackUrl } from "@models/routes"
import { betterAuthClient } from "@services/adapters/auth-client"

/**
 * Supported OAuth providers for client-side social sign-in triggers.
 */
export type SocialOAuthProvider = "github" | "google"

/**
 * TanStack Query mutation starting a GitHub or Google OAuth sign-in redirect.
 */
export function useSocialSignInMutation(callbackUrl?: string) {
   return useMutation({
      mutationFn: async (provider: SocialOAuthProvider) => {
         const resolvedCallbackUrl = sanitizeCallbackUrl(callbackUrl)
         const oauthResponse = await betterAuthClient.signIn.social({
            provider,
            callbackURL: resolvedCallbackUrl,
            errorCallbackURL: "/auth/error",
         })

         if (oauthResponse?.error) {
            throw new Error(
               oauthResponse.error.message ??
                  `Unable to start ${provider} sign-in. Verify OAuth provider credentials.`
            )
         }

         return oauthResponse.data
      },
   })
}

/**
 * TanStack Query mutation signing in via a browser WebAuthn passkey prompt.
 */
export function usePasskeySignInMutation(callbackUrl?: string) {
   const router = useRouter()

   return useMutation({
      mutationFn: async () => {
         const passkeyResponse = await betterAuthClient.signIn.passkey()

         if (passkeyResponse?.error) {
            throw new Error(
               passkeyResponse.error.message ??
                  "Passkey sign-in was cancelled or no matching passkey was found."
            )
         }

         return passkeyResponse.data
      },
      onSuccess: async () => {
         await router.invalidate()
         await router.navigate({ to: sanitizeCallbackUrl(callbackUrl) })
      },
   })
}
