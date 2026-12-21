"use client"

import { KeyRound } from "lucide-react"
import { PERMISSION_CODES, type PermissionCode } from "@models/permission.model"
import { PermissionGate } from "@views/components/access-control/permission-gate"
import { SettingsPasswordForm } from "@views/components/settings/settings-password-form"
import {
   Alert,
   Card,
   CardContent,
   CardDescription,
   CardHeader,
   CardTitle,
} from "@views/components/ui"

/**
 * Props accepted by the SettingsPasswordCard component.
 */
export interface SettingsPasswordCardProperties {
   readonly grantedPermissions: readonly PermissionCode[]
}

/**
 * Renders the credential password rotation card gated by `security:manage`,
 * composing the `SettingsPasswordForm` view.
 */
export function SettingsPasswordCard({ grantedPermissions }: SettingsPasswordCardProperties) {
   return (
      <Card>
         <CardHeader>
            <div className="flex items-center gap-2">
               <KeyRound className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
               <CardTitle>Change password</CardTitle>
            </div>
            <CardDescription>
               Rotate your credential password regularly and optionally sign out other active
               devices.
            </CardDescription>
         </CardHeader>

         <CardContent>
            <PermissionGate
               grantedPermissions={grantedPermissions}
               requiredPermission={PERMISSION_CODES.SECURITY_MANAGE}
               fallback={
                  <Alert tone="info" title="Security changes restricted">
                     Your current permissions do not include{" "}
                     <code className="font-mono text-xs">{PERMISSION_CODES.SECURITY_MANAGE}</code>.
                  </Alert>
               }
            >
               <SettingsPasswordForm />
            </PermissionGate>
         </CardContent>
      </Card>
   )
}
