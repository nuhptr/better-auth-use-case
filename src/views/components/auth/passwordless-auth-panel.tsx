import { Fingerprint, Mail } from "lucide-react"
import { INITIAL_AUTH_ACTION_STATE } from "@models/auth-forms"
import { sanitizeCallbackUrl } from "@models/routes"
import { sendMagicLinkAction } from "@viewmodels/actions/passwordless"
import { useServerFormAction } from "@viewmodels/hooks/use-server-form-action"
import { usePasskeySignInMutation } from "@viewmodels/queries/auth"
import { Alert, Button, FieldError, Input, Label, Separator } from "@views/components/ui"

/**
 * Props accepted by the PasswordlessAuthPanel component supporting both email
 * magic links and WebAuthn passkey authentication.
 */
export interface PasswordlessAuthPanelProperties {
   readonly callbackUrl?: string
}

/**
 * Minimalist passwordless sign-in panel offering one-time email magic links
 * and WebAuthn passkey authentication backed by `usePasskeySignInMutation`.
 */
export function PasswordlessAuthPanel({ callbackUrl }: PasswordlessAuthPanelProperties) {
   const [magicLinkState, submitMagicLinkAction, isSendingMagicLink] = useServerFormAction(
      sendMagicLinkAction,
      INITIAL_AUTH_ACTION_STATE
   )
   const passkeyMutation = usePasskeySignInMutation(callbackUrl)

   const emailErrorMessage = magicLinkState.fieldErrors?.email
   const destinationPath = sanitizeCallbackUrl(callbackUrl)
   const isPasskeyBusy = passkeyMutation.isPending
   const passkeyError = passkeyMutation.error?.message ?? null

   return (
      <div className="space-y-5">
         <form action={submitMagicLinkAction} className="space-y-4">
            {callbackUrl ? (
               <input type="hidden" name="callbackUrl" value={destinationPath} />
            ) : null}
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
                  disabled={isSendingMagicLink || isPasskeyBusy}
                  hasError={Boolean(emailErrorMessage)}
                  aria-describedby={emailErrorMessage ? "passwordless-magic-link-error" : undefined}
               />
               <FieldError id="passwordless-magic-link-error" errorMessage={emailErrorMessage} />
            </div>

            <Button
               type="submit"
               className="w-full"
               isLoading={isSendingMagicLink}
               disabled={isPasskeyBusy}
            >
               <Mail className="size-4 shrink-0" aria-hidden="true" />
               <span>Send magic link</span>
            </Button>
         </form>

         <Separator label="or use a passkey" />

         <div className="space-y-3">
            {passkeyError ? (
               <Alert tone="error" title="Passkey sign-in failed">
                  {passkeyError}
               </Alert>
            ) : null}
            <Button
               type="button"
               variant="secondary"
               className="w-full"
               isLoading={isPasskeyBusy}
               disabled={isSendingMagicLink}
               onClick={() => passkeyMutation.mutate()}
            >
               <Fingerprint className="size-4 shrink-0" aria-hidden="true" />
               <span>Sign in with a passkey</span>
            </Button>
         </div>
      </div>
   )
}
