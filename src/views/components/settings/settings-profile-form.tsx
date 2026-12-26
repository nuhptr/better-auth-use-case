import { INITIAL_AUTH_ACTION_STATE } from "@models/auth-forms"
import type { AccountSettingsSnapshot } from "@models/settings"
import { updateProfileAction } from "@viewmodels/actions/settings"
import { useServerFormAction } from "@viewmodels/hooks/use-server-form-action"
import { ActionStatusFeedback } from "@views/components/shared/action-status-feedback"
import { Button, FieldError, Input, Label } from "@views/components/ui"

/**
 * Props accepted by the SettingsProfileForm component.
 */
export interface SettingsProfileFormProperties {
   readonly user: AccountSettingsSnapshot["user"]
}

/**
 * Renders the editable profile name and email form wired to
 * `updateProfileAction` via `useServerFormAction`.
 */
export function SettingsProfileForm({ user }: SettingsProfileFormProperties) {
   const [profileState, submitProfileAction, isUpdatingProfile] = useServerFormAction(
      updateProfileAction,
      INITIAL_AUTH_ACTION_STATE
   )

   const profileNameError = profileState.fieldErrors?.name
   const profileEmailError = profileState.fieldErrors?.email

   return (
      <form action={submitProfileAction} className="space-y-5">
         <ActionStatusFeedback
            actionState={profileState}
            successTitle="Profile updated"
            errorTitle="Could not update profile"
         />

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
                  defaultValue={user.name ?? ""}
                  required
                  disabled={isUpdatingProfile}
                  hasError={Boolean(profileNameError)}
                  aria-describedby={profileNameError ? "settings-profile-name-error" : undefined}
               />
               <FieldError id="settings-profile-name-error" errorMessage={profileNameError} />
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
                  defaultValue={user.email}
                  required
                  disabled={isUpdatingProfile}
                  hasError={Boolean(profileEmailError)}
                  aria-describedby={profileEmailError ? "settings-profile-email-error" : undefined}
               />
               <FieldError id="settings-profile-email-error" errorMessage={profileEmailError} />
            </div>
         </div>

         <div className="flex justify-end">
            <Button type="submit" isLoading={isUpdatingProfile}>
               Save profile
            </Button>
         </div>
      </form>
   )
}
