"use client"

import { PERMISSION_CODES, type PermissionCode } from "@models/permission.model"
import type { AccountSettingsSnapshot } from "@models/settings.model"
import { PasskeyEnrollmentCard } from "@views/components/settings/passkey-enrollment-card"
import { PermissionGate } from "@views/components/access-control/permission-gate"
import { SettingsLinkedAccountsCard } from "@views/components/settings/settings-linked-accounts-card"
import { SettingsPasswordCard } from "@views/components/settings/settings-password-card"
import { SettingsProfileCard } from "@views/components/settings/settings-profile-card"
import { SettingsTwoFactorCard } from "@views/components/settings/settings-two-factor-card"

/**
 * Props accepted by the Account Profile & Security Settings interactive section.
 */
export interface ProfileSettingsSectionProperties {
   readonly accountSnapshot: AccountSettingsSnapshot
   readonly grantedPermissions: readonly PermissionCode[]
}

/**
 * Minimalist account profile and security settings orchestrator composing the
 * profile details, password rotation, two-factor authentication, passkey
 * enrollment, and linked OAuth account cards with granular PBAC gating.
 */
export function ProfileSettingsSection({
   accountSnapshot,
   grantedPermissions,
}: ProfileSettingsSectionProperties) {
   return (
      <div className="space-y-6">
         <SettingsProfileCard user={accountSnapshot.user} grantedPermissions={grantedPermissions} />

         {accountSnapshot.hasCredentialPassword ? (
            <SettingsPasswordCard grantedPermissions={grantedPermissions} />
         ) : null}

         <SettingsTwoFactorCard
            initialTwoFactorEnabled={accountSnapshot.twoFactorEnabled}
            grantedPermissions={grantedPermissions}
         />

         <PermissionGate
            grantedPermissions={grantedPermissions}
            requiredPermission={PERMISSION_CODES.SECURITY_MANAGE}
         >
            <PasskeyEnrollmentCard />
         </PermissionGate>

         <SettingsLinkedAccountsCard
            linkedAccounts={accountSnapshot.linkedAccounts}
            grantedPermissions={grantedPermissions}
         />
      </div>
   )
}
