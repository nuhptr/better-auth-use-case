"use client"

import { ShieldCheck } from "lucide-react"
import { PERMISSION_CODES, type PermissionCode } from "@models/permission.model"
import { useTwoFactorSettings } from "@viewmodels/hooks/use-two-factor-settings.hook"
import { PermissionGate } from "@views/components/access-control/permission-gate"
import { SettingsTwoFactorEnrollment } from "@views/components/settings/settings-two-factor-enrollment"
import { SettingsTwoFactorPasswordForm } from "@views/components/settings/settings-two-factor-password-form"
import {
   Alert,
   Badge,
   Card,
   CardContent,
   CardDescription,
   CardHeader,
   CardTitle,
} from "@views/components/ui"

/**
 * Props accepted by the SettingsTwoFactorCard component.
 */
export interface SettingsTwoFactorCardProperties {
   readonly initialTwoFactorEnabled: boolean
   readonly grantedPermissions: readonly PermissionCode[]
}

/**
 * Renders the Two-Factor Authentication management card gated by
 * `security:manage`, delegating setup state to `useTwoFactorSettings`.
 */
export function SettingsTwoFactorCard({
   initialTwoFactorEnabled,
   grantedPermissions,
}: SettingsTwoFactorCardProperties) {
   const twoFactorState = useTwoFactorSettings(initialTwoFactorEnabled)
   const isEnabled = twoFactorState.isTwoFactorEnabled

   return (
      <Card>
         <CardHeader>
            <div className="flex items-center justify-between gap-3">
               <div className="flex items-center gap-2">
                  <ShieldCheck className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                  <CardTitle>Two-factor authentication</CardTitle>
               </div>
               <Badge variant={isEnabled ? "success" : "outline"}>
                  {isEnabled ? "Enabled" : "Disabled"}
               </Badge>
            </div>
            <CardDescription>
               Protect your account with a time-based one-time password (TOTP) authenticator app and
               single-use recovery backup codes.
            </CardDescription>
         </CardHeader>

         <CardContent className="space-y-5">
            <PermissionGate
               grantedPermissions={grantedPermissions}
               requiredPermission={PERMISSION_CODES.SECURITY_MANAGE}
               fallback={
                  <Alert tone="info" title="Two-factor management restricted">
                     Your current permissions do not include{" "}
                     <code className="font-mono text-xs">{PERMISSION_CODES.SECURITY_MANAGE}</code>.
                  </Alert>
               }
            >
               {twoFactorState.twoFactorStatusMessage ? (
                  <Alert tone="success" title="Two-factor status">
                     {twoFactorState.twoFactorStatusMessage}
                  </Alert>
               ) : null}

               {twoFactorState.twoFactorErrorMessage ? (
                  <Alert tone="error" title="Two-factor action failed">
                     {twoFactorState.twoFactorErrorMessage}
                  </Alert>
               ) : null}

               {!isEnabled && twoFactorState.pendingEnrollment ? (
                  <SettingsTwoFactorEnrollment
                     pendingEnrollment={twoFactorState.pendingEnrollment}
                     confirmationTotpCode={twoFactorState.confirmationTotpCode}
                     isBusy={twoFactorState.isTwoFactorBusy}
                     onCodeChange={twoFactorState.setConfirmationTotpCode}
                     onConfirmSubmit={twoFactorState.handleConfirmTwoFactor}
                     onCancelSetup={twoFactorState.handleCancelEnrollment}
                  />
               ) : (
                  <SettingsTwoFactorPasswordForm
                     mode={isEnabled ? "disable" : "enable"}
                     passwordValue={twoFactorState.twoFactorPassword}
                     isBusy={twoFactorState.isTwoFactorBusy}
                     onPasswordChange={twoFactorState.setTwoFactorPassword}
                     onFormSubmit={
                        isEnabled
                           ? twoFactorState.handleDisableTwoFactor
                           : twoFactorState.handleEnableTwoFactor
                     }
                  />
               )}
            </PermissionGate>
         </CardContent>
      </Card>
   )
}
