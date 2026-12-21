"use client"

import { useActionState, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { KeyRound, Link2, ShieldCheck, UserCheck } from "lucide-react"
import { INITIAL_AUTH_ACTION_STATE } from "@models/auth-forms.model"
import { PERMISSION_CODES, type PermissionCode } from "@models/permission.model"
import type { AccountSettingsSnapshot, LinkedAccountSummary } from "@models/settings.model"
import { betterAuthClient } from "@services/adapters/better-auth.client"
import {
   changePasswordAction,
   unlinkAccountAction,
   updateProfileAction,
} from "@viewmodels/actions/settings.actions"
import { PasskeyEnrollmentCard } from "@views/components/passkey-enrollment-card"
import { PermissionGate } from "@views/components/permission-gate"
import {
   Alert,
   Badge,
   Button,
   Card,
   CardContent,
   CardDescription,
   CardHeader,
   CardTitle,
   FieldError,
   Input,
   Label,
} from "@views/components/ui"

/**
 * Props accepted by the Account Profile & Security Settings interactive section.
 */
export interface ProfileSettingsSectionProperties {
   readonly accountSnapshot: AccountSettingsSnapshot
   readonly grantedPermissions: readonly PermissionCode[]
}

/**
 * Ephemeral two-factor enrollment details returned by Better Auth before the
 * user confirms their authenticator app with a 6-digit TOTP code.
 */
interface PendingTwoFactorEnrollment {
   readonly totpUri: string
   readonly backupCodes: readonly string[]
}

/**
 * Formats an ISO timestamp string into a readable short calendar date.
 */
function formatIsoDate(isoDateString: string): string {
   const parsedDate = new Date(isoDateString)
   if (Number.isNaN(parsedDate.getTime())) {
      return isoDateString
   }

   return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
   }).format(parsedDate)
}

/**
 * Formats a provider identifier into a human-friendly label.
 */
function formatProviderDisplayName(providerId: string): string {
   switch (providerId.toLowerCase()) {
      case "github":
         return "GitHub"
      case "google":
         return "Google"
      case "credential":
         return "Email & Password"
      default:
         return providerId
   }
}

/**
 * Props accepted by the isolated UnlinkAccountRowForm sub-component.
 */
interface UnlinkAccountRowProperties {
   readonly linkedAccount: LinkedAccountSummary
   readonly canUnlinkAccount: boolean
}

/**
 * Renders a single linked authentication provider row with an isolated
 * `useActionState` unlink form so feedback stays scoped to that provider.
 */
function UnlinkAccountRow({ linkedAccount, canUnlinkAccount }: UnlinkAccountRowProperties) {
   const [unlinkState, submitUnlinkAction, isUnlinking] = useActionState(
      unlinkAccountAction,
      INITIAL_AUTH_ACTION_STATE
   )

   const isCredentialAccount = linkedAccount.providerId === "credential"

   return (
      <li className="space-y-3 rounded-xl border border-hairline bg-surface p-4">
         <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
               <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-ink-primary">
                     {formatProviderDisplayName(linkedAccount.providerId)}
                  </p>
                  <Badge variant="outline" className="font-mono">
                     {linkedAccount.providerId}
                  </Badge>
               </div>
               <p className="text-xs text-ink-muted">
                  Connected {formatIsoDate(linkedAccount.createdAt)}
               </p>
            </div>

            {!isCredentialAccount && canUnlinkAccount ? (
               <form action={submitUnlinkAction}>
                  <input type="hidden" name="providerId" value={linkedAccount.providerId} />
                  <input type="hidden" name="accountId" value={linkedAccount.accountId} />
                  <Button type="submit" variant="destructive" size="sm" isLoading={isUnlinking}>
                     Unlink
                  </Button>
               </form>
            ) : null}
         </div>

         {unlinkState.status === "error" && unlinkState.message ? (
            <Alert tone="error" title="Could not unlink provider">
               {unlinkState.message}
            </Alert>
         ) : null}

         {unlinkState.status === "success" && unlinkState.message ? (
            <Alert tone="success" title="Provider unlinked">
               {unlinkState.message}
            </Alert>
         ) : null}
      </li>
   )
}

/**
 * Minimalist account profile and security settings view composed of four
 * hairline cards: Profile details, Password rotation, Two-Factor Authentication
 * enrollment/management, and Linked OAuth accounts — all gated by granular PBAC
 * permissions via `PermissionGate`.
 */
export function ProfileSettingsSection({
   accountSnapshot,
   grantedPermissions,
}: ProfileSettingsSectionProperties) {
   const router = useRouter()

   const [profileState, submitProfileAction, isUpdatingProfile] = useActionState(
      updateProfileAction,
      INITIAL_AUTH_ACTION_STATE
   )
   const [passwordState, submitPasswordAction, isChangingPassword] = useActionState(
      changePasswordAction,
      INITIAL_AUTH_ACTION_STATE
   )

   const [isTwoFactorEnabled, setIsTwoFactorEnabled] = useState(accountSnapshot.twoFactorEnabled)
   const [twoFactorPassword, setTwoFactorPassword] = useState("")
   const [pendingEnrollment, setPendingEnrollment] = useState<PendingTwoFactorEnrollment | null>(
      null
   )
   const [confirmationTotpCode, setConfirmationTotpCode] = useState("")
   const [isTwoFactorBusy, setIsTwoFactorBusy] = useState(false)
   const [twoFactorStatusMessage, setTwoFactorStatusMessage] = useState<string | null>(null)
   const [twoFactorErrorMessage, setTwoFactorErrorMessage] = useState<string | null>(null)

   const [linkingProvider, setLinkingProvider] = useState<"github" | "google" | null>(null)
   const [linkSocialErrorMessage, setLinkSocialErrorMessage] = useState<string | null>(null)

   const connectedProviderIds = new Set(
      accountSnapshot.linkedAccounts.map((linkedAccount) => linkedAccount.providerId.toLowerCase())
   )
   const canUnlinkExternalAccount = accountSnapshot.linkedAccounts.length > 1

   async function handleEnableTwoFactor(submitEvent: FormEvent<HTMLFormElement>) {
      submitEvent.preventDefault()
      setTwoFactorErrorMessage(null)
      setTwoFactorStatusMessage(null)

      if (twoFactorPassword.trim().length === 0) {
         setTwoFactorErrorMessage(
            "Enter your current password to enable two-factor authentication."
         )
         return
      }

      setIsTwoFactorBusy(true)

      try {
         const enableResponse = await betterAuthClient.twoFactor.enable({
            password: twoFactorPassword,
         })

         if (
            enableResponse.error ||
            !enableResponse.data ||
            !("totpURI" in enableResponse.data) ||
            !("backupCodes" in enableResponse.data)
         ) {
            setTwoFactorErrorMessage(
               enableResponse.error?.message ??
                  "Unable to start two-factor enrollment. Verify your password and try again."
            )
            setIsTwoFactorBusy(false)
            return
         }

         setPendingEnrollment({
            totpUri: enableResponse.data.totpURI,
            backupCodes: enableResponse.data.backupCodes,
         })
         setTwoFactorPassword("")
         setTwoFactorStatusMessage(
            "Add the setup URI below to your authenticator app, save your backup codes, and enter a 6-digit code to finish."
         )
      } catch (caughtError: unknown) {
         const fallbackMessage =
            caughtError instanceof Error
               ? caughtError.message
               : "Unable to start two-factor enrollment."
         setTwoFactorErrorMessage(fallbackMessage)
      } finally {
         setIsTwoFactorBusy(false)
      }
   }

   async function handleConfirmTwoFactor(submitEvent: FormEvent<HTMLFormElement>) {
      submitEvent.preventDefault()
      setTwoFactorErrorMessage(null)
      setTwoFactorStatusMessage(null)

      const trimmedTotpCode = confirmationTotpCode.trim()
      if (!/^\d{6}$/.test(trimmedTotpCode)) {
         setTwoFactorErrorMessage("Enter a valid 6-digit authenticator code to confirm enrollment.")
         return
      }

      setIsTwoFactorBusy(true)

      try {
         const verifyResponse = await betterAuthClient.twoFactor.verifyTotp({
            code: trimmedTotpCode,
         })

         if (verifyResponse.error) {
            setTwoFactorErrorMessage(
               verifyResponse.error.message ??
                  "The confirmation code was not accepted. Check your authenticator clock and try again."
            )
            setIsTwoFactorBusy(false)
            return
         }

         setIsTwoFactorEnabled(true)
         setPendingEnrollment(null)
         setConfirmationTotpCode("")
         setTwoFactorStatusMessage("Two-factor authentication is now active on your account.")
         router.refresh()
      } catch (caughtError: unknown) {
         const fallbackMessage =
            caughtError instanceof Error
               ? caughtError.message
               : "Unable to verify two-factor enrollment."
         setTwoFactorErrorMessage(fallbackMessage)
      } finally {
         setIsTwoFactorBusy(false)
      }
   }

   async function handleDisableTwoFactor(submitEvent: FormEvent<HTMLFormElement>) {
      submitEvent.preventDefault()
      setTwoFactorErrorMessage(null)
      setTwoFactorStatusMessage(null)

      if (twoFactorPassword.trim().length === 0) {
         setTwoFactorErrorMessage(
            "Enter your current password to disable two-factor authentication."
         )
         return
      }

      setIsTwoFactorBusy(true)

      try {
         const disableResponse = await betterAuthClient.twoFactor.disable({
            password: twoFactorPassword,
         })

         if (disableResponse.error) {
            setTwoFactorErrorMessage(
               disableResponse.error.message ??
                  "Unable to disable two-factor authentication. Verify your password and try again."
            )
            setIsTwoFactorBusy(false)
            return
         }

         setIsTwoFactorEnabled(false)
         setPendingEnrollment(null)
         setTwoFactorPassword("")
         setTwoFactorStatusMessage("Two-factor authentication has been disabled for your account.")
         router.refresh()
      } catch (caughtError: unknown) {
         const fallbackMessage =
            caughtError instanceof Error
               ? caughtError.message
               : "Unable to disable two-factor authentication."
         setTwoFactorErrorMessage(fallbackMessage)
      } finally {
         setIsTwoFactorBusy(false)
      }
   }

   async function handleLinkSocialProvider(provider: "github" | "google") {
      setLinkingProvider(provider)
      setLinkSocialErrorMessage(null)

      try {
         const linkResponse = await betterAuthClient.linkSocial({
            provider,
            callbackURL: "/settings",
         })

         if (linkResponse.error) {
            setLinkSocialErrorMessage(
               linkResponse.error.message ??
                  `Unable to link ${formatProviderDisplayName(provider)}. Please try again.`
            )
            setLinkingProvider(null)
         }
      } catch (caughtError: unknown) {
         const fallbackMessage =
            caughtError instanceof Error
               ? caughtError.message
               : "Unable to initiate social account linking."
         setLinkSocialErrorMessage(fallbackMessage)
         setLinkingProvider(null)
      }
   }

   const profileNameError = profileState.fieldErrors?.name
   const profileEmailError = profileState.fieldErrors?.email

   const currentPasswordError = passwordState.fieldErrors?.currentPassword
   const newPasswordError = passwordState.fieldErrors?.newPassword
   const confirmPasswordError = passwordState.fieldErrors?.confirmPassword

   return (
      <div className="space-y-6">
         <Card>
            <CardHeader>
               <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                     <UserCheck className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                     <CardTitle>Profile details</CardTitle>
                  </div>
                  <Badge variant={accountSnapshot.user.emailVerified ? "success" : "warning"}>
                     {accountSnapshot.user.emailVerified ? "Email verified" : "Unverified email"}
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
                        <code className="font-mono text-xs">{PERMISSION_CODES.PROFILE_UPDATE}</code>
                        . Contact an administrator to request profile editing access.
                     </Alert>
                  }
               >
                  <form action={submitProfileAction} className="space-y-5">
                     {profileState.status === "success" && profileState.message ? (
                        <Alert tone="success" title="Profile updated">
                           {profileState.message}
                        </Alert>
                     ) : null}

                     {profileState.status === "error" && profileState.message ? (
                        <Alert tone="error" title="Could not update profile">
                           {profileState.message}
                        </Alert>
                     ) : null}

                     <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                           <Label htmlFor="settings-profile-name" isRequired>
                              Full name
                           </Label>
                           <Input
                              id="settings-profile-name"
                              name="name"
                              type="text"
                              autoComplete="name"
                              defaultValue={accountSnapshot.user.name ?? ""}
                              required
                              disabled={isUpdatingProfile}
                              hasError={Boolean(profileNameError)}
                              aria-describedby={
                                 profileNameError ? "settings-profile-name-error" : undefined
                              }
                           />
                           <FieldError
                              id="settings-profile-name-error"
                              errorMessage={profileNameError}
                           />
                        </div>

                        <div className="space-y-1.5">
                           <Label htmlFor="settings-profile-email" isRequired>
                              Email address
                           </Label>
                           <Input
                              id="settings-profile-email"
                              name="email"
                              type="email"
                              autoComplete="email"
                              defaultValue={accountSnapshot.user.email}
                              required
                              disabled={isUpdatingProfile}
                              hasError={Boolean(profileEmailError)}
                              aria-describedby={
                                 profileEmailError ? "settings-profile-email-error" : undefined
                              }
                           />
                           <FieldError
                              id="settings-profile-email-error"
                              errorMessage={profileEmailError}
                           />
                        </div>
                     </div>

                     <div className="flex justify-end">
                        <Button type="submit" isLoading={isUpdatingProfile}>
                           Save profile
                        </Button>
                     </div>
                  </form>
               </PermissionGate>
            </CardContent>
         </Card>

         {accountSnapshot.hasCredentialPassword ? (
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
                           <code className="font-mono text-xs">
                              {PERMISSION_CODES.SECURITY_MANAGE}
                           </code>
                           .
                        </Alert>
                     }
                  >
                     <form action={submitPasswordAction} className="space-y-5">
                        {passwordState.status === "success" && passwordState.message ? (
                           <Alert tone="success" title="Password updated">
                              {passwordState.message}
                           </Alert>
                        ) : null}

                        {passwordState.status === "error" && passwordState.message ? (
                           <Alert tone="error" title="Could not change password">
                              {passwordState.message}
                           </Alert>
                        ) : null}

                        <div className="space-y-1.5">
                           <Label htmlFor="settings-current-password" isRequired>
                              Current password
                           </Label>
                           <Input
                              id="settings-current-password"
                              name="currentPassword"
                              type="password"
                              autoComplete="current-password"
                              required
                              disabled={isChangingPassword}
                              hasError={Boolean(currentPasswordError)}
                              aria-describedby={
                                 currentPasswordError
                                    ? "settings-current-password-error"
                                    : undefined
                              }
                           />
                           <FieldError
                              id="settings-current-password-error"
                              errorMessage={currentPasswordError}
                           />
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                           <div className="space-y-1.5">
                              <Label htmlFor="settings-new-password" isRequired>
                                 New password
                              </Label>
                              <Input
                                 id="settings-new-password"
                                 name="newPassword"
                                 type="password"
                                 autoComplete="new-password"
                                 required
                                 disabled={isChangingPassword}
                                 hasError={Boolean(newPasswordError)}
                                 aria-describedby={
                                    newPasswordError ? "settings-new-password-error" : undefined
                                 }
                              />
                              <FieldError
                                 id="settings-new-password-error"
                                 errorMessage={newPasswordError}
                              />
                           </div>

                           <div className="space-y-1.5">
                              <Label htmlFor="settings-confirm-password" isRequired>
                                 Confirm new password
                              </Label>
                              <Input
                                 id="settings-confirm-password"
                                 name="confirmPassword"
                                 type="password"
                                 autoComplete="new-password"
                                 required
                                 disabled={isChangingPassword}
                                 hasError={Boolean(confirmPasswordError)}
                                 aria-describedby={
                                    confirmPasswordError
                                       ? "settings-confirm-password-error"
                                       : undefined
                                 }
                              />
                              <FieldError
                                 id="settings-confirm-password-error"
                                 errorMessage={confirmPasswordError}
                              />
                           </div>
                        </div>

                        <label className="flex items-center gap-2.5 text-sm text-ink-secondary">
                           <input
                              type="checkbox"
                              name="revokeOtherSessions"
                              value="true"
                              disabled={isChangingPassword}
                              className="size-4 rounded border-hairline-strong accent-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                           />
                           <span>Sign out all other active sessions after changing password</span>
                        </label>

                        <div className="flex justify-end">
                           <Button type="submit" isLoading={isChangingPassword}>
                              Update password
                           </Button>
                        </div>
                     </form>
                  </PermissionGate>
               </CardContent>
            </Card>
         ) : null}

         <Card>
            <CardHeader>
               <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                     <ShieldCheck
                        className="size-4 shrink-0 text-ink-secondary"
                        aria-hidden="true"
                     />
                     <CardTitle>Two-factor authentication</CardTitle>
                  </div>
                  <Badge variant={isTwoFactorEnabled ? "success" : "outline"}>
                     {isTwoFactorEnabled ? "Enabled" : "Disabled"}
                  </Badge>
               </div>
               <CardDescription>
                  Protect your account with a time-based one-time password (TOTP) authenticator app
                  and single-use recovery backup codes.
               </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
               <PermissionGate
                  grantedPermissions={grantedPermissions}
                  requiredPermission={PERMISSION_CODES.SECURITY_MANAGE}
                  fallback={
                     <Alert tone="info" title="Two-factor management restricted">
                        Your current permissions do not include{" "}
                        <code className="font-mono text-xs">
                           {PERMISSION_CODES.SECURITY_MANAGE}
                        </code>
                        .
                     </Alert>
                  }
               >
                  {twoFactorStatusMessage ? (
                     <Alert tone="success" title="Two-factor status">
                        {twoFactorStatusMessage}
                     </Alert>
                  ) : null}

                  {twoFactorErrorMessage ? (
                     <Alert tone="error" title="Two-factor action failed">
                        {twoFactorErrorMessage}
                     </Alert>
                  ) : null}

                  {isTwoFactorEnabled ? (
                     <form onSubmit={handleDisableTwoFactor} className="space-y-4">
                        <div className="space-y-1.5">
                           <Label htmlFor="settings-disable-two-factor-password" isRequired>
                              Confirm password to disable 2FA
                           </Label>
                           <Input
                              id="settings-disable-two-factor-password"
                              type="password"
                              autoComplete="current-password"
                              placeholder="Enter your current password"
                              value={twoFactorPassword}
                              onChange={(changeEvent) =>
                                 setTwoFactorPassword(changeEvent.target.value)
                              }
                              disabled={isTwoFactorBusy}
                           />
                        </div>

                        <div className="flex justify-end">
                           <Button type="submit" variant="destructive" isLoading={isTwoFactorBusy}>
                              Disable two-factor authentication
                           </Button>
                        </div>
                     </form>
                  ) : pendingEnrollment ? (
                     <div className="space-y-5">
                        <div className="space-y-2 rounded-xl border border-hairline bg-surface p-4">
                           <p className="font-mono text-[11px] font-medium tracking-widest text-ink-secondary uppercase">
                              Authenticator setup URI
                           </p>
                           <p className="break-all rounded-lg border border-hairline bg-canvas p-3 font-mono text-xs text-ink-primary select-all">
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

                        <form onSubmit={handleConfirmTwoFactor} className="space-y-4">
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
                                 onChange={(changeEvent) =>
                                    setConfirmationTotpCode(changeEvent.target.value)
                                 }
                                 disabled={isTwoFactorBusy}
                              />
                           </div>

                           <div className="flex flex-wrap items-center justify-end gap-2.5">
                              <Button
                                 type="button"
                                 variant="ghost"
                                 disabled={isTwoFactorBusy}
                                 onClick={() => {
                                    setPendingEnrollment(null)
                                    setConfirmationTotpCode("")
                                    setTwoFactorErrorMessage(null)
                                 }}
                              >
                                 Cancel setup
                              </Button>
                              <Button type="submit" isLoading={isTwoFactorBusy}>
                                 Verify and activate 2FA
                              </Button>
                           </div>
                        </form>
                     </div>
                  ) : (
                     <form onSubmit={handleEnableTwoFactor} className="space-y-4">
                        <div className="space-y-1.5">
                           <Label htmlFor="settings-enable-two-factor-password" isRequired>
                              Current password
                           </Label>
                           <Input
                              id="settings-enable-two-factor-password"
                              type="password"
                              autoComplete="current-password"
                              placeholder="Enter your password to begin setup"
                              value={twoFactorPassword}
                              onChange={(changeEvent) =>
                                 setTwoFactorPassword(changeEvent.target.value)
                              }
                              disabled={isTwoFactorBusy}
                           />
                        </div>

                        <div className="flex justify-end">
                           <Button type="submit" isLoading={isTwoFactorBusy}>
                              Enable two-factor authentication
                           </Button>
                        </div>
                     </form>
                  )}
               </PermissionGate>
            </CardContent>
         </Card>

         <PermissionGate
            grantedPermissions={grantedPermissions}
            requiredPermission={PERMISSION_CODES.SECURITY_MANAGE}
         >
            <PasskeyEnrollmentCard />
         </PermissionGate>

         <Card>
            <CardHeader>
               <div className="flex items-center gap-2">
                  <Link2 className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                  <CardTitle>Linked accounts</CardTitle>
               </div>
               <CardDescription>
                  Connect GitHub or Google for one-click sign-in, or remove external providers you
                  no longer use.
               </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
               {linkSocialErrorMessage ? (
                  <Alert tone="error" title="Could not link account">
                     {linkSocialErrorMessage}
                  </Alert>
               ) : null}

               {accountSnapshot.linkedAccounts.length > 0 ? (
                  <ul className="space-y-3">
                     {accountSnapshot.linkedAccounts.map((linkedAccount) => (
                        <UnlinkAccountRow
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
                  <div className="grid grid-cols-1 gap-3 border-t border-hairline pt-4 sm:grid-cols-2">
                     <div className="flex items-center justify-between gap-3 rounded-xl border border-hairline bg-surface px-3.5 py-2.5">
                        <span className="text-sm font-medium text-ink-primary">GitHub</span>
                        <Button
                           type="button"
                           variant={connectedProviderIds.has("github") ? "secondary" : "primary"}
                           size="sm"
                           isLoading={linkingProvider === "github"}
                           disabled={linkingProvider !== null || connectedProviderIds.has("github")}
                           onClick={() => handleLinkSocialProvider("github")}
                        >
                           {connectedProviderIds.has("github") ? "Connected" : "Connect"}
                        </Button>
                     </div>

                     <div className="flex items-center justify-between gap-3 rounded-xl border border-hairline bg-surface px-3.5 py-2.5">
                        <span className="text-sm font-medium text-ink-primary">Google</span>
                        <Button
                           type="button"
                           variant={connectedProviderIds.has("google") ? "secondary" : "primary"}
                           size="sm"
                           isLoading={linkingProvider === "google"}
                           disabled={linkingProvider !== null || connectedProviderIds.has("google")}
                           onClick={() => handleLinkSocialProvider("google")}
                        >
                           {connectedProviderIds.has("google") ? "Connected" : "Connect"}
                        </Button>
                     </div>
                  </div>
               </PermissionGate>
            </CardContent>
         </Card>
      </div>
   )
}
