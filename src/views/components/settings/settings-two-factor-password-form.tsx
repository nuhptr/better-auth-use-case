"use client"

import type { FormEvent } from "react"
import { Button, Input, Label } from "@views/components/ui"

/**
 * Props accepted by the SettingsTwoFactorPasswordForm component.
 */
export interface SettingsTwoFactorPasswordFormProperties {
   readonly mode: "enable" | "disable"
   readonly passwordValue: string
   readonly isBusy: boolean
   readonly onPasswordChange: (nextPassword: string) => void
   readonly onFormSubmit: (submitEvent: FormEvent<HTMLFormElement>) => void
}

/**
 * Renders the password confirmation form used to initiate two-factor
 * authentication enrollment or disable an active TOTP factor.
 */
export function SettingsTwoFactorPasswordForm({
   mode,
   passwordValue,
   isBusy,
   onPasswordChange,
   onFormSubmit,
}: SettingsTwoFactorPasswordFormProperties) {
   const isDisableMode = mode === "disable"
   const passwordFieldId = isDisableMode
      ? "settings-disable-two-factor-password"
      : "settings-enable-two-factor-password"

   return (
      <form onSubmit={onFormSubmit} className="space-y-4">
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
               value={passwordValue}
               onChange={(changeEvent) => onPasswordChange(changeEvent.target.value)}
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
