import { useState } from "react"
import { ShieldCheck } from "lucide-react"
import { PERMISSION_CODES, type PermissionCode } from "@models/permission"
import type { PendingTwoFactorEnrollment } from "@viewmodels/queries/two-factor"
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
 * `security:manage`, coordinating enrollment and disable flows via TanStack
 * Query mutations in its child forms.
 */
export function SettingsTwoFactorCard({
   initialTwoFactorEnabled,
   grantedPermissions,
}: SettingsTwoFactorCardProperties) {
   const [isTwoFactorEnabled, setIsTwoFactorEnabled] = useState(initialTwoFactorEnabled)
   const [pendingEnrollment, setPendingEnrollment] = useState<PendingTwoFactorEnrollment | null>(
      null
   )
   const [statusMessage, setStatusMessage] = useState<string | null>(null)
   const [errorMessage, setErrorMessage] = useState<string | null>(null)

   return (
      <Card>
         <CardHeader>
            <div className="flex items-center justify-between gap-3">
               <div className="flex items-center gap-2">
                  <ShieldCheck className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                  <CardTitle>Two-factor authentication</CardTitle>
               </div>
               <Badge variant={isTwoFactorEnabled ? "success" : "outline"}>
                  {isTwoFactorEnabled ? "Enabled" : "Disabled"}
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
               {statusMessage ? (
                  <Alert tone="success" title="Two-factor status">
                     {statusMessage}
                  </Alert>
               ) : null}
               {errorMessage ? (
                  <Alert tone="error" title="Two-factor action failed">
                     {errorMessage}
                  </Alert>
               ) : null}

               {!isTwoFactorEnabled && pendingEnrollment ? (
                  <SettingsTwoFactorEnrollment
                     pendingEnrollment={pendingEnrollment}
                     onVerified={() => {
                        setIsTwoFactorEnabled(true)
                        setPendingEnrollment(null)
                        setErrorMessage(null)
                        setStatusMessage("Two-factor authentication is now active on your account.")
                     }}
                     onCancel={() => {
                        setPendingEnrollment(null)
                        setErrorMessage(null)
                     }}
                     onError={setErrorMessage}
                  />
               ) : (
                  <SettingsTwoFactorPasswordForm
                     mode={isTwoFactorEnabled ? "disable" : "enable"}
                     onEnrollmentReady={(enrollmentData) => {
                        setPendingEnrollment(enrollmentData)
                        setErrorMessage(null)
                        setStatusMessage(
                           "Add the setup URI below to your authenticator app, save your backup codes, and enter a 6-digit code to finish."
                        )
                     }}
                     onDisabled={() => {
                        setIsTwoFactorEnabled(false)
                        setPendingEnrollment(null)
                        setErrorMessage(null)
                        setStatusMessage(
                           "Two-factor authentication has been disabled for your account."
                        )
                     }}
                     onError={setErrorMessage}
                  />
               )}
            </PermissionGate>
         </CardContent>
      </Card>
   )
}
