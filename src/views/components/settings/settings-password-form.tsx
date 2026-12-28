import { INITIAL_AUTH_ACTION_STATE } from "@models/auth-forms"
import { changePasswordAction } from "@viewmodels/actions/settings"
import { useServerFormAction } from "@viewmodels/hooks/use-server-form-action"
import { ActionStatusFeedback } from "@views/components/shared/action-status-feedback"
import { Button, FieldError, Input, Label } from "@views/components/ui"

/**
 * Renders the credential password rotation form with optional revocation of
 * all other active sessions, wired to `changePasswordAction`.
 */
export function SettingsPasswordForm() {
   const [passwordState, submitPasswordAction, isChangingPassword] = useServerFormAction(
      changePasswordAction,
      INITIAL_AUTH_ACTION_STATE
   )

   const currentPasswordError = passwordState.fieldErrors?.currentPassword
   const newPasswordError = passwordState.fieldErrors?.newPassword
   const confirmPasswordError = passwordState.fieldErrors?.confirmPassword

   return (
      <form action={submitPasswordAction} className="space-y-5">
         <ActionStatusFeedback
            actionState={passwordState}
            successTitle="Password updated"
            errorTitle="Could not change password"
         />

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
                  currentPasswordError ? "settings-current-password-error" : undefined
               }
            />
            <FieldError id="settings-current-password-error" errorMessage={currentPasswordError} />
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
                  aria-describedby={newPasswordError ? "settings-new-password-error" : undefined}
               />
               <FieldError id="settings-new-password-error" errorMessage={newPasswordError} />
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
                     confirmPasswordError ? "settings-confirm-password-error" : undefined
                  }
               />
               <FieldError
                  id="settings-confirm-password-error"
                  errorMessage={confirmPasswordError}
               />
            </div>
         </div>

         <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-secondary">
            <input
               type="checkbox"
               name="revokeOtherSessions"
               value="true"
               disabled={isChangingPassword}
               className="size-4 cursor-pointer rounded border-hairline-strong accent-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed"
            />
            <span>Sign out all other active sessions after changing password</span>
         </label>

         <div className="flex justify-end">
            <Button type="submit" isLoading={isChangingPassword}>
               Update password
            </Button>
         </div>
      </form>
   )
}
