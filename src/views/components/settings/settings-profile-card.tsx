"use client"

import { UserCheck } from "lucide-react"
import { PERMISSION_CODES, type PermissionCode } from "@models/permission.model"
import type { AccountSettingsSnapshot } from "@models/settings.model"
import { PermissionGate } from "@views/components/access-control/permission-gate"
import { SettingsProfileForm } from "@views/components/settings/settings-profile-form"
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
 * Props accepted by the SettingsProfileCard component.
 */
export interface SettingsProfileCardProperties {
   readonly user: AccountSettingsSnapshot["user"]
   readonly grantedPermissions: readonly PermissionCode[]
}

/**
 * Renders the account profile details card allowing users with the
 * `profile:update` permission to edit their display name and email address.
 */
export function SettingsProfileCard({ user, grantedPermissions }: SettingsProfileCardProperties) {
   return (
      <Card>
         <CardHeader>
            <div className="flex items-center justify-between gap-3">
               <div className="flex items-center gap-2">
                  <UserCheck className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                  <CardTitle>Profile details</CardTitle>
               </div>
               <Badge variant={user.emailVerified ? "success" : "warning"}>
                  {user.emailVerified ? "Email verified" : "Unverified email"}
               </Badge>
            </div>
            <CardDescription>
               Update the display name and primary email address associated with your account.
            </CardDescription>
         </CardHeader>

         <CardContent>
            <PermissionGate
               grantedPermissions={grantedPermissions}
               requiredPermission={PERMISSION_CODES.PROFILE_UPDATE}
               fallback={
                  <Alert tone="info" title="Read-only profile">
                     Your current access permissions do not include{" "}
                     <code className="font-mono text-xs">{PERMISSION_CODES.PROFILE_UPDATE}</code>.
                     Contact an administrator to request profile editing access.
                  </Alert>
               }
            >
               <SettingsProfileForm user={user} />
            </PermissionGate>
         </CardContent>
      </Card>
   )
}
