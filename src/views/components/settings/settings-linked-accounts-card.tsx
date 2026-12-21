"use client"

import { Link2 } from "lucide-react"
import { PERMISSION_CODES, type PermissionCode } from "@models/permission.model"
import type { LinkedAccountSummary } from "@models/settings.model"
import { PermissionGate } from "@views/components/access-control/permission-gate"
import { SettingsSocialProviderGrid } from "@views/components/settings/settings-social-provider-grid"
import { SettingsUnlinkAccountRow } from "@views/components/settings/settings-unlink-account-row"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@views/components/ui"

/**
 * Props accepted by the SettingsLinkedAccountsCard component.
 */
export interface SettingsLinkedAccountsCardProperties {
   readonly linkedAccounts: readonly LinkedAccountSummary[]
   readonly grantedPermissions: readonly PermissionCode[]
}

/**
 * Renders connected authentication providers with isolated unlink controls and
 * PBAC-gated OAuth linking triggers for GitHub and Google.
 */
export function SettingsLinkedAccountsCard({
   linkedAccounts,
   grantedPermissions,
}: SettingsLinkedAccountsCardProperties) {
   const connectedProviderIds = new Set(
      linkedAccounts.map((linkedAccount) => linkedAccount.providerId.toLowerCase())
   )
   const canUnlinkExternalAccount = linkedAccounts.length > 1

   return (
      <Card>
         <CardHeader>
            <div className="flex items-center gap-2">
               <Link2 className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
               <CardTitle>Linked accounts</CardTitle>
            </div>
            <CardDescription>
               Connect GitHub or Google for one-click sign-in, or remove external providers you no
               longer use.
            </CardDescription>
         </CardHeader>

         <CardContent className="space-y-5">
            {linkedAccounts.length > 0 ? (
               <ul className="space-y-3">
                  {linkedAccounts.map((linkedAccount) => (
                     <SettingsUnlinkAccountRow
                        key={linkedAccount.id}
                        linkedAccount={linkedAccount}
                        canUnlinkAccount={canUnlinkExternalAccount}
                     />
                  ))}
               </ul>
            ) : (
               <p className="text-sm text-ink-secondary">
                  No external authentication accounts are linked yet.
               </p>
            )}

            <PermissionGate
               grantedPermissions={grantedPermissions}
               requiredPermission={PERMISSION_CODES.SECURITY_MANAGE}
            >
               <SettingsSocialProviderGrid connectedProviderIds={connectedProviderIds} />
            </PermissionGate>
         </CardContent>
      </Card>
   )
}
