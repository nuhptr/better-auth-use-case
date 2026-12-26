import { INITIAL_AUTH_ACTION_STATE } from "@models/auth-forms"
import { inviteOrganizationMemberAction } from "@viewmodels/actions/organization"
import { useServerFormAction } from "@viewmodels/hooks/use-server-form-action"
import { ActionStatusFeedback } from "@views/components/shared/action-status-feedback"
import { Button, FieldError, Input, Label } from "@views/components/ui"

/**
 * Props accepted by the OrganizationInviteForm component.
 */
export interface OrganizationInviteFormProperties {
   readonly organizationId: string
}

/**
 * Renders the teammate email and workspace role invitation form wired to
 * `inviteOrganizationMemberAction`.
 */
export function OrganizationInviteForm({ organizationId }: OrganizationInviteFormProperties) {
   const [inviteState, submitInviteAction, isInviting] = useServerFormAction(
      inviteOrganizationMemberAction,
      INITIAL_AUTH_ACTION_STATE
   )

   const inviteEmailError = inviteState.fieldErrors?.email
   const inviteRoleError = inviteState.fieldErrors?.role

   return (
      <form action={submitInviteAction} className="space-y-4">
         <input type="hidden" name="organizationId" value={organizationId} />

         <ActionStatusFeedback
            actionState={inviteState}
            successTitle="Invitation sent"
            errorTitle="Could not send invitation"
         />

         <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-2">
               <Label htmlFor="org-invite-email" isRequired>
                  Teammate email
               </Label>
               <Input
                  id="org-invite-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="teammate@example.com"
                  required
                  disabled={isInviting}
                  hasError={Boolean(inviteEmailError)}
                  aria-describedby={inviteEmailError ? "org-invite-email-error" : undefined}
               />
               <FieldError id="org-invite-email-error" errorMessage={inviteEmailError} />
            </div>

            <div className="space-y-1.5">
               <Label htmlFor="org-invite-role" isRequired>
                  Role
               </Label>
               <select
                  id="org-invite-role"
                  name="role"
                  defaultValue="member"
                  disabled={isInviting}
                  aria-invalid={Boolean(inviteRoleError) || undefined}
                  aria-describedby={inviteRoleError ? "org-invite-role-error" : undefined}
                  className="flex h-10 w-full rounded-xl border border-hairline-strong bg-surface-elevated px-3.5 text-sm text-ink-primary transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:opacity-50"
               >
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
               </select>
               <FieldError id="org-invite-role-error" errorMessage={inviteRoleError} />
            </div>
         </div>

         <div className="flex justify-end">
            <Button type="submit" isLoading={isInviting}>
               Send invitation
            </Button>
         </div>
      </form>
   )
}
