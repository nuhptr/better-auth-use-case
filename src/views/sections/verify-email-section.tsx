import { Link } from "@tanstack/react-router"
import { useEffect, useRef, useState } from "react"
import { Loader2 } from "lucide-react"
import { INITIAL_AUTH_ACTION_STATE } from "@models/auth-forms"
import { betterAuthClient } from "@services/adapters/auth-client"
import { resendVerificationEmailAction } from "@viewmodels/actions/auth"
import { useServerFormAction } from "@viewmodels/hooks/use-server-form-action"
import { Alert, Button, FieldError, Input, Label, Separator } from "@views/components/ui"

/**
 * Props accepted by the minimalist VerifyEmailSection presentation view.
 */
export interface VerifyEmailSectionProperties {
   readonly verificationToken?: string
   readonly initialEmail?: string
}

/**
 * Token verification lifecycle state rendered when a verificationToken query
 * parameter is present on the verify-email route.
 */
type VerificationStatus = "idle" | "verifying" | "verified" | "error"

/**
 * Minimalist email verification section that automatically validates an inbound
 * verification token via betterAuthClient.verifyEmail and always provides an
 * accessible form to request a fresh verification email.
 */
export function VerifyEmailSection({
   verificationToken,
   initialEmail,
}: VerifyEmailSectionProperties) {
   const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>(
      verificationToken ? "verifying" : "idle"
   )
   const [verificationErrorMessage, setVerificationErrorMessage] = useState<string | null>(null)
   const hasAttemptedVerificationReference = useRef(false)

   const [resendActionState, submitResendAction, isResending] = useServerFormAction(
      resendVerificationEmailAction,
      INITIAL_AUTH_ACTION_STATE
   )

   useEffect(() => {
      if (!verificationToken || hasAttemptedVerificationReference.current) {
         return
      }

      hasAttemptedVerificationReference.current = true
      let isMounted = true

      async function verifyInboundToken(tokenValue: string) {
         try {
            const verificationResponse = await betterAuthClient.verifyEmail({
               query: {
                  token: tokenValue,
               },
            })

            if (!isMounted) {
               return
            }

            if (verificationResponse.error) {
               setVerificationStatus("error")
               setVerificationErrorMessage(
                  verificationResponse.error.message ||
                     "This verification link is invalid or has expired."
               )
               return
            }

            setVerificationStatus("verified")
            setVerificationErrorMessage(null)
         } catch {
            if (!isMounted) {
               return
            }

            setVerificationStatus("error")
            setVerificationErrorMessage(
               "Unable to verify your email right now. Please request a new link below."
            )
         }
      }

      void verifyInboundToken(verificationToken)

      return () => {
         isMounted = false
      }
   }, [verificationToken])

   const emailErrorMessage = resendActionState.fieldErrors?.email

   return (
      <div className="space-y-6">
         {verificationStatus === "verifying" ? (
            <div
               role="status"
               aria-live="polite"
               className="flex items-center gap-3 rounded-xl border border-hairline bg-surface px-4 py-3.5 text-sm text-ink-secondary"
            >
               <Loader2
                  className="size-4 shrink-0 animate-spin text-ink-primary"
                  aria-hidden="true"
               />
               <span>Verifying your email address...</span>
            </div>
         ) : null}

         {verificationStatus === "verified" ? (
            <Alert tone="success" title="Email verified">
               <p>Your email address has been confirmed. You can now sign in to your account.</p>
               <p className="mt-2">
                  <Link
                     to="/auth/sign-in"
                     className="font-medium underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                     Continue to sign in
                  </Link>
               </p>
            </Alert>
         ) : null}

         {verificationStatus === "error" ? (
            <Alert tone="error" title="Verification failed">
               {verificationErrorMessage || "This verification link is invalid or has expired."}
            </Alert>
         ) : null}

         {verificationStatus !== "idle" ? <Separator label="Resend link" /> : null}

         <form action={submitResendAction} className="space-y-4">
            {resendActionState.status === "success" && resendActionState.message ? (
               <Alert tone="success" title="Verification email sent">
                  {resendActionState.message}
               </Alert>
            ) : null}

            {resendActionState.status === "error" && resendActionState.message ? (
               <Alert tone="error" title="Could not resend email">
                  {resendActionState.message}
               </Alert>
            ) : null}

            <div className="space-y-1.5">
               <Label htmlFor="verify-email-address" isRequired>
                  Email address
               </Label>
               <Input
                  id="verify-email-address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  defaultValue={initialEmail}
                  placeholder="name@example.com"
                  required
                  disabled={isResending}
                  hasError={Boolean(emailErrorMessage)}
                  aria-describedby={emailErrorMessage ? "verify-email-address-error" : undefined}
               />
               <FieldError id="verify-email-address-error" errorMessage={emailErrorMessage} />
            </div>

            <Button type="submit" variant="secondary" className="w-full" isLoading={isResending}>
               Resend verification email
            </Button>
         </form>
      </div>
   )
}
