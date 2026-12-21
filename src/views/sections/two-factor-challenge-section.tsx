"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { sanitizeCallbackUrl } from "@models/routes.model"
import { betterAuthClient } from "@services/adapters/better-auth.client"
import {
   Alert,
   Button,
   FieldError,
   Input,
   Label,
   TabsBar,
   type TabNavigationItem,
} from "@views/components/ui"

/**
 * Supported verification modes during the two-factor authentication challenge.
 */
export type TwoFactorVerificationMode = "totp" | "backup"

/**
 * Props accepted by the TwoFactorChallengeSection interactive view.
 */
export interface TwoFactorChallengeSectionProperties {
   readonly callbackUrl?: string
}

/**
 * Interactive two-factor authentication challenge allowing users to verify
 * their session using either a 6-digit authenticator TOTP code or a single-use
 * backup recovery code before redirecting to the sanitized callback URL.
 */
export function TwoFactorChallengeSection({ callbackUrl }: TwoFactorChallengeSectionProperties) {
   const router = useRouter()
   const [verificationMode, setVerificationMode] = useState<TwoFactorVerificationMode>("totp")
   const [verificationCode, setVerificationCode] = useState("")
   const [isSubmitting, setIsSubmitting] = useState(false)
   const [fieldErrorMessage, setFieldErrorMessage] = useState<string | null>(null)
   const [challengeErrorMessage, setChallengeErrorMessage] = useState<string | null>(null)

   const modeTabItems: readonly TabNavigationItem[] = [
      {
         id: "totp",
         label: "Authenticator app",
         isActive: verificationMode === "totp",
      },
      {
         id: "backup",
         label: "Backup code",
         isActive: verificationMode === "backup",
      },
   ]

   function handleSelectVerificationMode(selectedTabIdentifier: string) {
      if (selectedTabIdentifier === "totp" || selectedTabIdentifier === "backup") {
         setVerificationMode(selectedTabIdentifier)
         setVerificationCode("")
         setFieldErrorMessage(null)
         setChallengeErrorMessage(null)
      }
   }

   async function handleSubmitVerification(submitEvent: FormEvent<HTMLFormElement>) {
      submitEvent.preventDefault()
      setFieldErrorMessage(null)
      setChallengeErrorMessage(null)

      const trimmedCode = verificationCode.trim()

      if (trimmedCode.length === 0) {
         setFieldErrorMessage(
            verificationMode === "totp"
               ? "Enter the 6-digit code from your authenticator app."
               : "Enter one of your backup recovery codes."
         )
         return
      }

      if (verificationMode === "totp" && !/^\d{6}$/.test(trimmedCode)) {
         setFieldErrorMessage("Authenticator codes must be exactly 6 digits.")
         return
      }

      setIsSubmitting(true)

      try {
         const verificationResult =
            verificationMode === "totp"
               ? await betterAuthClient.twoFactor.verifyTotp({ code: trimmedCode })
               : await betterAuthClient.twoFactor.verifyBackupCode({ code: trimmedCode })

         if (verificationResult.error) {
            setChallengeErrorMessage(
               verificationResult.error.message ??
                  "The verification code is invalid or expired. Please try again."
            )
            setIsSubmitting(false)
            return
         }

         router.push(sanitizeCallbackUrl(callbackUrl))
         router.refresh()
      } catch (caughtError: unknown) {
         const fallbackMessage =
            caughtError instanceof Error
               ? caughtError.message
               : "Unable to verify two-factor authentication right now."
         setChallengeErrorMessage(fallbackMessage)
         setIsSubmitting(false)
      }
   }

   return (
      <div className="space-y-5">
         <TabsBar
            items={modeTabItems}
            onSelectTab={handleSelectVerificationMode}
            ariaLabel="Two-factor verification method"
         />

         <form onSubmit={handleSubmitVerification} className="space-y-5" noValidate>
            {challengeErrorMessage ? (
               <Alert tone="error" title="Verification failed">
                  {challengeErrorMessage}
               </Alert>
            ) : null}

            <div className="space-y-1.5">
               <Label htmlFor="two-factor-code" isRequired>
                  {verificationMode === "totp"
                     ? "6-digit authenticator code"
                     : "Backup recovery code"}
               </Label>
               <Input
                  id="two-factor-code"
                  name="code"
                  type="text"
                  inputMode={verificationMode === "totp" ? "numeric" : "text"}
                  autoComplete="one-time-code"
                  placeholder={verificationMode === "totp" ? "123456" : "Enter a backup code"}
                  value={verificationCode}
                  onChange={(changeEvent) => setVerificationCode(changeEvent.target.value)}
                  disabled={isSubmitting}
                  hasError={Boolean(fieldErrorMessage)}
                  aria-describedby={
                     fieldErrorMessage ? "two-factor-code-error" : "two-factor-code-hint"
                  }
               />
               <p id="two-factor-code-hint" className="text-xs text-ink-muted">
                  {verificationMode === "totp"
                     ? "Open your authenticator app (such as 1Password, Authy, or Google Authenticator) and enter the current 6-digit code."
                     : "Each backup recovery code can only be used once to regain access to your account."}
               </p>
               <FieldError
                  id="two-factor-code-error"
                  errorMessage={fieldErrorMessage ?? undefined}
               />
            </div>

            <Button type="submit" className="w-full" isLoading={isSubmitting}>
               Verify and continue
            </Button>
         </form>
      </div>
   )
}
