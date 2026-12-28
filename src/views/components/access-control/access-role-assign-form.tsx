import { INITIAL_AUTH_ACTION_STATE } from "@models/auth-forms"
import type { AccessRoleWithPermissions } from "@models/permission"
import type { AccessControlUserSummary } from "@models/settings"
import { assignRoleAction } from "@viewmodels/actions/access-control"
import { useServerFormAction } from "@viewmodels/hooks/use-server-form-action"
import { ActionStatusFeedback } from "@views/components/shared/action-status-feedback"
import { Button, FieldError, Label, Select } from "@views/components/ui"

/**
 * Props accepted by the AccessRoleAssignForm component.
 */
export interface AccessRoleAssignFormProperties {
   readonly roles: readonly AccessRoleWithPermissions[]
   readonly users: readonly AccessControlUserSummary[]
}

/**
 * Renders the user-to-role assignment form wired to `assignRoleAction`.
 */
export function AccessRoleAssignForm({ roles, users }: AccessRoleAssignFormProperties) {
   const [assignState, submitAssignAction, isAssigningRole] = useServerFormAction(
      assignRoleAction,
      INITIAL_AUTH_ACTION_STATE
   )

   const userSelectionError = assignState.fieldErrors?.userId
   const roleSelectionError = assignState.fieldErrors?.roleId

   return (
      <form
         action={submitAssignAction}
         className="space-y-4 rounded-xl border border-hairline bg-surface p-4"
      >
         <ActionStatusFeedback
            actionState={assignState}
            successTitle="Role assigned"
            errorTitle="Could not assign role"
         />

         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
               <Label htmlFor="access-control-user-select" isRequired>
                  User
               </Label>
               <Select
                  id="access-control-user-select"
                  name="userId"
                  required
                  disabled={isAssigningRole || users.length === 0}
                  hasError={Boolean(userSelectionError)}
                  aria-describedby={userSelectionError ? "access-control-user-error" : undefined}
               >
                  <option value="">Select a user</option>
                  {users.map((userSummary) => (
                     <option key={userSummary.id} value={userSummary.id}>
                        {userSummary.name} ({userSummary.email})
                     </option>
                  ))}
               </Select>
               <FieldError id="access-control-user-error" errorMessage={userSelectionError} />
            </div>

            <div className="space-y-1.5">
               <Label htmlFor="access-control-role-select" isRequired>
                  Access role
               </Label>
               <Select
                  id="access-control-role-select"
                  name="roleId"
                  required
                  disabled={isAssigningRole || roles.length === 0}
                  hasError={Boolean(roleSelectionError)}
                  aria-describedby={roleSelectionError ? "access-control-role-error" : undefined}
               >
                  <option value="">Select a role</option>
                  {roles.map((accessRole) => (
                     <option key={accessRole.id} value={accessRole.id}>
                        {accessRole.name}
                     </option>
                  ))}
               </Select>
               <FieldError id="access-control-role-error" errorMessage={roleSelectionError} />
            </div>
         </div>

         <div className="flex justify-end">
            <Button
               type="submit"
               size="sm"
               isLoading={isAssigningRole}
               disabled={users.length === 0 || roles.length === 0}
            >
               Assign role
            </Button>
         </div>
      </form>
   )
}
