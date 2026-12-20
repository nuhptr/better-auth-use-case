"use client"

import { useActionState, useState } from "react"
import { useRouter } from "next/navigation"
import { Fingerprint, Mail } from "lucide-react"
import { INITIAL_AUTH_ACTION_STATE } from "@models/auth-forms.model"
import { betterAuthClient } from "@services/adapters/better-auth.client"
import { sendMagicLinkAction } from "@viewmodels/actions/passwordless.actions"
import { Alert, Button, FieldError, Input, Label, Separator } from "@views/components/ui"

/**
 * Props accepted by the PasswordlessAuthPanel component supporting both email
 * magic links and WebAuthn passkey authentication.
 */
export interface PasswordlessAuthPanelProperties {
   readonly callbackUrl?: string
}

/**
 * Minimalist passwordless sign-in panel offering two frictionless flows:
 * 1. One-time email magic link via `sendMagicLinkAction` (React 19 `useActionState`)
 * 2. WebAuthn / FIDO2 Passkey sign-in via `betterAuthClient.signIn.passkey()`
 */
export function PasswordlessAuthPanel({ callbackUrl }: PasswordlessAuthPanelProperties) {
   const router = useRouter()
   const [magicLinkState, submitMagicLinkAction, isSendingMagicLink] = useActionState(
      sendMagicLinkAction,
      INITIAL_AUTH_ACTION_STATE
   )

   const [isPasskeyPending, setIsPasskeyPending] = useState(false)
   const [passkeyErrorMessage, setPasskeyErrorMessage] = useState<string | null>(null)
   const [passkeyStatusMessage, setPasskeyStatusMessage] = useState<string | null>(null)

   const emailErrorMessage = magicLinkState.fieldErrors?.email
   const destinationPath =
      callbackUrl && callbackUrl.startsWith("/") && !callbackUrl.startsWith("//")
         ? callbackUrl
         : "/dashboard"

   async function handlePasskeySignIn() {
      setIsPasskeyPending(true)
      setPasskeyErrorMessage(null)
      setPasskeyStatusMessage(null)

      try {
         const passkeyResponse = await betterAuthClient.signIn.passkey()

         if (passkeyResponse?.error) {
            setPasskeyErrorMessage(
               passkeyResponse.error.message ??
                  "Passkey sign-in was cancelled or could not be verified. Please try again."
            )
            setIsPasskeyPending(false)
            return
         }

         setPasskeyStatusMessage("Passkey verified. Redirecting to your workspace...")
         router.push(destinationPath)
         router.refresh()
      } catch (caughtError: unknown) {
         const fallbackMessage =
            caughtError instanceof Error
               ? caughtError.message
               : "Unable to complete passkey sign-in on this device."
         setPasskeyErrorMessage(fallbackMessage)
         setIsPasskeyPending(false)
      }
   }

   return (
      <div className="space-y-5">
         <form action={submitMagicLinkAction} className="space-y-4">
            {callbackUrl ? <input type="hidden" name="callbackUrl" value={callbackUrl} /> : null}

            {magicLinkState.status === "success" && magicLinkState.message ? (
               <Alert tone="success" title="Magic link sent">
                  {magicLinkState.message}
               </Alert>
            ) : null}

            {magicLinkState.status === "error" && magicLinkState.message ? (
               <Alert tone="error" title="Could not send magic link">
                  {magicLinkState.message}
               </Alert>
            ) : null}

            <div className="space-y-1.5">
               <Label htmlFor="passwordless-magic-link-email" isRequired>
                  Email address
               </Label>
               <Input
                  id="passwordless-magic-link-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  required
                  disabled={isSendingMagicLink || isPasskeyPending}
                  hasError={Boolean(emailErrorMessage)}
                  aria-describedby={emailErrorMessage ? "passwordless-magic-link-error" : undefined}
               />
               <FieldError id="passwordless-magic-link-error" errorMessage={emailErrorMessage} />
            </div>

            <Button
               type="submit"
               className="w-full"
               isLoading={isSendingMagicLink}
               disabled={isPasskeyPending}
            >
               <Mail className="size-4 shrink-0" aria-hidden="true" />
               <span>Send magic link</span>
            </Button>
         </form>

         <Separator label="or use a passkey" />

         <div className="space-y-3">
            {passkeyStatusMessage ? (
               <Alert tone="success" title="Signed in with passkey">
                  {passkeyStatusMessage}
               </Alert>
            ) : null}

            {passkeyErrorMessage ? (
               <Alert tone="error" title="Passkey sign-in failed">
                  {passkeyErrorMessage}
               </Alert>
            ) : null}

            <Button
               type="button"
               variant="secondary"
               className="w-full"
               isLoading={isPasskeyPending}
               disabled={isSendingMagicLink}
               onClick={handlePasskeySignIn}
            >
               <Fingerprint className="size-4 shrink-0" aria-hidden="true" />
               <span>Sign in with a passkey</span>
            </Button>
         </div>
      </div>
   )
}
