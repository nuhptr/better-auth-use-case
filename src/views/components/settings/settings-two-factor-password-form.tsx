import { useState } from "react"
import {
   useDisableTwoFactorMutation,
   useEnableTwoFactorMutation,
   type PendingTwoFactorEnrollment,
} from "@viewmodels/queries/two-factor"
import { Button, Input, Label } from "@views/components/ui"

/**
 * Props accepted by the SettingsTwoFactorPasswordForm component.
 */
export interface SettingsTwoFactorPasswordFormProperties {
   readonly mode: "enable" | "disable"
   readonly onEnrollmentReady: (enrollmentData: PendingTwoFactorEnrollment) => void
   readonly onDisabled: () => void
   readonly onError: (errorMessage: string | null) => void
}

/**
 * Renders the password confirmation form used to initiate two-factor
 * authentication enrollment or disable an active TOTP factor via TanStack Query.
 */
export function SettingsTwoFactorPasswordForm({
   mode,
   onEnrollmentReady,
   onDisabled,
   onError,
}: SettingsTwoFactorPasswordFormProperties) {
   const [twoFactorPassword, setTwoFactorPassword] = useState("")
   const enableMutation = useEnableTwoFactorMutation()
   const disableMutation = useDisableTwoFactorMutation()

   const isDisableMode = mode === "disable"
   const isBusy = enableMutation.isPending || disableMutation.isPending
   const passwordFieldId = isDisableMode
      ? "settings-disable-two-factor-password"
      : "settings-enable-two-factor-password"

   return (
      <form
         onSubmit={(submitEvent) => {
            submitEvent.preventDefault()
            onError(null)
            if (isDisableMode) {
               disableMutation.mutate(twoFactorPassword, {
                  onSuccess: () => {
                     setTwoFactorPassword("")
                     onDisabled()
                  },
                  onError: (mutationError) => onError(mutationError.message),
               })
               return
            }
            enableMutation.mutate(twoFactorPassword, {
               onSuccess: (enrollmentData) => {
                  setTwoFactorPassword("")
                  onEnrollmentReady(enrollmentData)
               },
               onError: (mutationError) => onError(mutationError.message),
            })
         }}
         className="space-y-4"
      >
         <div className="space-y-1.5">
            <Label htmlFor={passwordFieldId} isRequired>
               {isDisableMode ? "Confirm password to disable 2FA" : "Current password"}
            </Label>
            <Input
               id={passwordFieldId}
               type="password"
               autoComplete="current-password"
               placeholder={
                  isDisableMode
                     ? "Enter your current password"
                     : "Enter your password to begin setup"
               }
               value={twoFactorPassword}
               onChange={(changeEvent) => setTwoFactorPassword(changeEvent.target.value)}
               disabled={isBusy}
            />
         </div>

         <div className="flex justify-end">
            <Button
               type="submit"
               variant={isDisableMode ? "destructive" : "primary"}
               isLoading={isBusy}
            >
               {isDisableMode
                  ? "Disable two-factor authentication"
                  : "Enable two-factor authentication"}
            </Button>
         </div>
      </form>
   )
}
