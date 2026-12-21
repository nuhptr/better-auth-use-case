"use client"

import { useState } from "react"
import { betterAuthClient } from "@services/adapters/better-auth.client"
import { formatProviderDisplayName } from "@views/components/settings/settings-unlink-account-row"
import { Alert, Button } from "@views/components/ui"

const LINKABLE_SOCIAL_PROVIDERS = ["github", "google"] as const

/**
 * Props accepted by the SettingsSocialProviderGrid component.
 */
export interface SettingsSocialProviderGridProperties {
   readonly connectedProviderIds: ReadonlySet<string>
}

/**
 * Renders the GitHub and Google OAuth linking grid with isolated loading and
 * error feedback for connecting external identity providers.
 */
export function SettingsSocialProviderGrid({
   connectedProviderIds,
}: SettingsSocialProviderGridProperties) {
   const [linkingProvider, setLinkingProvider] = useState<"github" | "google" | null>(null)
   const [linkSocialErrorMessage, setLinkSocialErrorMessage] = useState<string | null>(null)

   async function handleLinkSocialProvider(provider: "github" | "google") {
      setLinkingProvider(provider)
      setLinkSocialErrorMessage(null)

      try {
         const linkResponse = await betterAuthClient.linkSocial({
            provider,
            callbackURL: "/settings",
            errorCallbackURL: "/auth/error",
         })

         if (linkResponse.error) {
            setLinkSocialErrorMessage(
               linkResponse.error.message ??
                  `Unable to link ${formatProviderDisplayName(provider)}. Please try again.`
            )
            setLinkingProvider(null)
         }
      } catch (caughtError: unknown) {
         const fallbackMessage =
            caughtError instanceof Error
               ? caughtError.message
               : "Unable to initiate social account linking."
         setLinkSocialErrorMessage(fallbackMessage)
         setLinkingProvider(null)
      }
   }

   return (
      <div className="space-y-4">
         {linkSocialErrorMessage ? (
            <Alert tone="error" title="Could not link account">
               {linkSocialErrorMessage}
            </Alert>
         ) : null}

         <div className="grid grid-cols-1 gap-3 border-t border-hairline pt-4 sm:grid-cols-2">
            {LINKABLE_SOCIAL_PROVIDERS.map((provider) => {
               const isConnected = connectedProviderIds.has(provider)
               return (
                  <div
                     key={provider}
                     className="flex items-center justify-between gap-3 rounded-xl border border-hairline bg-surface px-3.5 py-2.5"
                  >
                     <span className="text-sm font-medium text-ink-primary">
                        {formatProviderDisplayName(provider)}
                     </span>
                     <Button
                        type="button"
                        variant={isConnected ? "secondary" : "primary"}
                        size="sm"
                        isLoading={linkingProvider === provider}
                        disabled={linkingProvider !== null || isConnected}
                        onClick={() => handleLinkSocialProvider(provider)}
                     >
                        {isConnected ? "Connected" : "Connect"}
                     </Button>
                  </div>
               )
            })}
         </div>
      </div>
   )
}
