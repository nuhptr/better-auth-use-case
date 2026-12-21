"use client"

import { useState } from "react"
import { sanitizeCallbackUrl } from "@models/routes.model"
import { betterAuthClient } from "@services/adapters/better-auth.client"
import { Alert, Button } from "@views/components/ui"

/**
 * Supported OAuth social identity providers for one-click authentication.
 */
export type SocialAuthProvider = "github" | "google"

/**
 * Props accepted by the minimalist SocialAuthButtons component.
 */
export interface SocialAuthButtonsProperties {
   readonly callbackUrl?: string
}

/**
 * Minimalist monochrome GitHub mark icon rendered inside the social sign-in button.
 */
function GitHubProviderIcon() {
   return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-4 shrink-0" aria-hidden="true">
         <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
      </svg>
   )
}

/**
 * Minimalist monochrome Google mark icon rendered inside the social sign-in button.
 */
function GoogleProviderIcon() {
   return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-4 shrink-0" aria-hidden="true">
         <path d="M21.805 10.023H12v3.955h5.617c-.242 1.29-.977 2.383-2.078 3.117v2.586h3.359c1.965-1.809 3.102-4.477 3.102-7.648 0-.68-.063-1.352-.195-2.01Z" />
         <path d="M12 22c2.797 0 5.145-.926 6.859-2.512l-3.359-2.586c-.93.625-2.121.996-3.5.996-2.695 0-4.977-1.82-5.793-4.266H2.734v2.668A10.002 10.002 0 0 0 12 22Z" />
         <path d="M6.207 13.632A6.01 6.01 0 0 1 5.891 12c0-.566.109-1.117.316-1.632V7.7H2.734A9.997 9.997 0 0 0 2 12c0 1.613.387 3.141 1.074 4.3l3.133-2.668Z" />
         <path d="M12 6.102c1.523 0 2.887.523 3.965 1.551l2.973-2.973C17.137 3.004 14.793 2 12 2a10.002 10.002 0 0 0-9.266 5.7l3.473 2.668C7.023 7.922 9.305 6.102 12 6.102Z" />
      </svg>
   )
}

/**
 * Minimalist GitHub and Google OAuth action buttons wired to Better Auth's
 * browser social sign-in flow with per-provider loading state and accessible
 * error reporting.
 */
export function SocialAuthButtons({ callbackUrl }: SocialAuthButtonsProperties) {
   const [pendingProvider, setPendingProvider] = useState<SocialAuthProvider | null>(null)
   const [socialErrorMessage, setSocialErrorMessage] = useState<string | null>(null)

   const resolvedCallbackUrl = sanitizeCallbackUrl(callbackUrl)

   async function handleSocialSignIn(provider: SocialAuthProvider) {
      setPendingProvider(provider)
      setSocialErrorMessage(null)

      try {
         const signInResponse = await betterAuthClient.signIn.social({
            provider,
            callbackURL: resolvedCallbackUrl,
         })

         if (signInResponse.error) {
            setSocialErrorMessage(
               signInResponse.error.message ??
                  `Unable to continue with ${provider === "github" ? "GitHub" : "Google"}. Please try again.`
            )
            setPendingProvider(null)
         }
      } catch (caughtError: unknown) {
         const fallbackMessage =
            caughtError instanceof Error
               ? caughtError.message
               : "Social authentication failed. Please check your connection and try again."
         setSocialErrorMessage(fallbackMessage)
         setPendingProvider(null)
      }
   }

   const isAnyProviderPending = pendingProvider !== null

   return (
      <div className="space-y-3">
         {socialErrorMessage ? (
            <Alert tone="error" title="Social sign-in failed">
               {socialErrorMessage}
            </Alert>
         ) : null}

         <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <Button
               type="button"
               variant="secondary"
               className="w-full"
               isLoading={pendingProvider === "github"}
               disabled={isAnyProviderPending}
               onClick={() => handleSocialSignIn("github")}
            >
               {pendingProvider === "github" ? null : <GitHubProviderIcon />}
               <span>GitHub</span>
            </Button>

            <Button
               type="button"
               variant="secondary"
               className="w-full"
               isLoading={pendingProvider === "google"}
               disabled={isAnyProviderPending}
               onClick={() => handleSocialSignIn("google")}
            >
               {pendingProvider === "google" ? null : <GoogleProviderIcon />}
               <span>Google</span>
            </Button>
         </div>
      </div>
   )
}
