import { useState } from "react"
import {
   useVerifyTwoFactorMutation,
   type PendingTwoFactorEnrollment,
} from "@viewmodels/queries/two-factor"
import { Button, Input, Label } from "@views/components/ui"

/**
 * Props accepted by the SettingsTwoFactorEnrollment component.
 */
export interface SettingsTwoFactorEnrollmentProperties {
   readonly pendingEnrollment: PendingTwoFactorEnrollment
   readonly onVerified: () => void
   readonly onCancel: () => void
   readonly onError: (errorMessage: string | null) => void
}

/**
 * Renders the active TOTP setup panel showing the authenticator URI, recovery
 * backup codes, and the 6-digit verification form backed by
 * `useVerifyTwoFactorMutation`.
 */
export function SettingsTwoFactorEnrollment({
   pendingEnrollment,
   onVerified,
   onCancel,
   onError,
}: SettingsTwoFactorEnrollmentProperties) {
   const [confirmationTotpCode, setConfirmationTotpCode] = useState("")
   const verifyMutation = useVerifyTwoFactorMutation()

   return (
      <div className="space-y-5">
         <div className="space-y-2 rounded-xl border border-hairline bg-surface p-4">
            <p className="font-mono text-[11px] font-medium tracking-widest text-ink-secondary uppercase">
               Authenticator setup URI
            </p>
            <p className="rounded-lg border border-hairline bg-canvas p-3 font-mono text-xs break-all text-ink-primary select-all">
               {pendingEnrollment.totpUri}
            </p>
         </div>

         <div className="space-y-2 rounded-xl border border-hairline bg-surface p-4">
            <p className="font-mono text-[11px] font-medium tracking-widest text-ink-secondary uppercase">
               Backup recovery codes (store safely)
            </p>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
               {pendingEnrollment.backupCodes.map((backupCode) => (
                  <li
                     key={backupCode}
                     className="rounded-lg border border-hairline bg-canvas px-3 py-1.5 text-center font-mono text-xs text-ink-primary select-all"
                  >
                     {backupCode}
                  </li>
               ))}
            </ul>
         </div>

         <form
            onSubmit={(submitEvent) => {
               submitEvent.preventDefault()
               onError(null)
               verifyMutation.mutate(confirmationTotpCode, {
                  onSuccess: () => {
                     setConfirmationTotpCode("")
                     onVerified()
                  },
                  onError: (mutationError) => onError(mutationError.message),
               })
            }}
            className="space-y-4"
         >
            <div className="space-y-1.5">
               <Label htmlFor="settings-confirm-totp-code" isRequired>
                  Confirm 6-digit authenticator code
               </Label>
               <Input
                  id="settings-confirm-totp-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="123456"
                  value={confirmationTotpCode}
                  onChange={(changeEvent) => setConfirmationTotpCode(changeEvent.target.value)}
                  disabled={verifyMutation.isPending}
               />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5">
               <Button
                  type="button"
                  variant="ghost"
                  disabled={verifyMutation.isPending}
                  onClick={onCancel}
               >
                  Cancel setup
               </Button>
               <Button type="submit" isLoading={verifyMutation.isPending}>
                  Verify and activate 2FA
               </Button>
            </div>
         </form>
      </div>
   )
}
