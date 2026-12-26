import { INITIAL_AUTH_ACTION_STATE } from "@models/auth-forms"
import { PERMISSION_CODES, type PermissionCode } from "@models/permission"
import type { AccessControlUserSummary } from "@models/settings"
import { revokeRoleAssignmentAction } from "@viewmodels/actions/access-control"
import { useServerFormAction } from "@viewmodels/hooks/use-server-form-action"
import { PermissionGate } from "@views/components/access-control/permission-gate"
import { Badge, Button } from "@views/components/ui"

/**
 * Props accepted by the isolated RevokeRoleAssignmentButton helper.
 */
interface RevokeRoleAssignmentButtonProperties {
   readonly assignmentId: string
   readonly roleName: string
}

/**
 * Compact destructive form button wired to `revokeRoleAssignmentAction` for
 * removing a single role assignment from a user.
 */
function RevokeRoleAssignmentButton({
   assignmentId,
   roleName,
}: RevokeRoleAssignmentButtonProperties) {
   const [revokeState, submitRevokeAction, isRevoking] = useServerFormAction(
      revokeRoleAssignmentAction,
      INITIAL_AUTH_ACTION_STATE
   )

   return (
      <form action={submitRevokeAction} className="inline-flex items-center gap-1.5">
         <input type="hidden" name="assignmentId" value={assignmentId} />
         <Button
            type="submit"
            variant="ghost"
            size="sm"
            isLoading={isRevoking}
            aria-label={`Revoke ${roleName} role`}
            className="h-6 rounded-full px-2 text-xs text-danger-ink hover:bg-danger-surface hover:text-danger-ink"
         >
            Revoke
         </Button>
         {revokeState.status === "error" && revokeState.message ? (
            <span role="alert" className="text-xs text-danger-ink">
               {revokeState.message}
            </span>
         ) : null}
      </form>
   )
}

/**
 * Props accepted by the AccessRoleAssignmentRow component.
 */
export interface AccessRoleAssignmentRowProperties {
   readonly userSummary: AccessControlUserSummary
   readonly grantedPermissions: readonly PermissionCode[]
}

/**
 * Renders a single workspace user row with their assigned PBAC role chips and
 * `access-control:manage`-gated revoke controls.
 */
export function AccessRoleAssignmentRow({
   userSummary,
   grantedPermissions,
}: AccessRoleAssignmentRowProperties) {
   return (
      <li className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
         <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink-primary">{userSummary.name}</p>
            <p className="truncate text-xs text-ink-muted">{userSummary.email}</p>
         </div>

         <div className="flex flex-wrap items-center gap-2">
            {userSummary.assignments.length > 0 ? (
               userSummary.assignments.map((roleAssignment) => (
                  <div
                     key={roleAssignment.assignmentId}
                     className="inline-flex items-center gap-1 rounded-full border border-hairline bg-surface py-0.5 pr-1 pl-2.5"
                  >
                     <span className="text-xs font-medium text-ink-primary">
                        {roleAssignment.roleName}
                     </span>
                     <PermissionGate
                        grantedPermissions={grantedPermissions}
                        requiredPermission={PERMISSION_CODES.ACCESS_CONTROL_MANAGE}
                     >
                        <RevokeRoleAssignmentButton
                           assignmentId={roleAssignment.assignmentId}
                           roleName={roleAssignment.roleName}
                        />
                     </PermissionGate>
                  </div>
               ))
            ) : (
               <Badge variant="outline">Default self-service</Badge>
            )}
         </div>
      </li>
   )
}
