import { useState } from "react"
import {
   useTwoFactorChallengeMutation,
   type TwoFactorVerificationMode,
} from "@viewmodels/queries/two-factor"
import { Alert, Button, Input, Label, TabsBar, type TabNavigationItem } from "@views/components/ui"

export type { TwoFactorVerificationMode }

/**
 * Props accepted by the TwoFactorChallengeSection interactive view.
 */
export interface TwoFactorChallengeSectionProperties {
   readonly callbackUrl?: string
}

/**
 * Interactive two-factor authentication challenge backed by
 * `useTwoFactorChallengeMutation`, supporting 6-digit TOTP codes and
 * single-use backup recovery codes.
 */
export function TwoFactorChallengeSection({ callbackUrl }: TwoFactorChallengeSectionProperties) {
   const [verificationMode, setVerificationMode] = useState<TwoFactorVerificationMode>("totp")
   const [verificationCode, setVerificationCode] = useState("")
   const challengeMutation = useTwoFactorChallengeMutation(callbackUrl)

   const isTotpMode = verificationMode === "totp"
   const challengeErrorMessage = challengeMutation.error?.message ?? null
   const modeTabItems: readonly TabNavigationItem[] = [
      { id: "totp", label: "Authenticator app", isActive: isTotpMode },
      { id: "backup", label: "Backup code", isActive: !isTotpMode },
   ]

   return (
      <div className="space-y-5">
         <TabsBar
            items={modeTabItems}
            onSelectTab={(selectedTabIdentifier) => {
               if (selectedTabIdentifier === "totp" || selectedTabIdentifier === "backup") {
                  setVerificationMode(selectedTabIdentifier)
                  setVerificationCode("")
                  challengeMutation.reset()
               }
            }}
            ariaLabel="Two-factor verification method"
         />

         <form
            onSubmit={(submitEvent) => {
               submitEvent.preventDefault()
               challengeMutation.mutate({ verificationMode, verificationCode })
            }}
            className="space-y-5"
            noValidate
         >
            {challengeErrorMessage ? (
               <Alert tone="error" title="Verification failed">
                  {challengeErrorMessage}
               </Alert>
            ) : null}

            <div className="space-y-1.5">
               <Label htmlFor="two-factor-code" isRequired>
                  {isTotpMode ? "6-digit authenticator code" : "Backup recovery code"}
               </Label>
               <Input
                  id="two-factor-code"
                  name="code"
                  type="text"
                  inputMode={isTotpMode ? "numeric" : "text"}
                  autoComplete="one-time-code"
                  placeholder={isTotpMode ? "123456" : "Enter a backup code"}
                  value={verificationCode}
                  onChange={(changeEvent) => setVerificationCode(changeEvent.target.value)}
                  disabled={challengeMutation.isPending}
                  hasError={Boolean(challengeErrorMessage)}
                  aria-describedby="two-factor-code-hint"
               />
               <p id="two-factor-code-hint" className="text-xs text-ink-muted">
                  {isTotpMode
                     ? "Open your authenticator app (such as 1Password, Authy, or Google Authenticator) and enter the current 6-digit code."
                     : "Each backup recovery code can only be used once to regain access to your account."}
               </p>
            </div>

            <Button type="submit" className="w-full" isLoading={challengeMutation.isPending}>
               Verify and continue
            </Button>
         </form>
      </div>
   )
}
