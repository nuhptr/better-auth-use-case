import { Shield } from "lucide-react"
import { INITIAL_AUTH_ACTION_STATE } from "@models/auth-forms"
import {
   PERMISSION_CODES,
   type AccessRoleWithPermissions,
   type PermissionCode,
} from "@models/permission"
import { seedDefaultAccessRolesAction } from "@viewmodels/actions/access-control"
import { useServerFormAction } from "@viewmodels/hooks/use-server-form-action"
import { ActionStatusFeedback } from "@views/components/shared/action-status-feedback"
import { PermissionGate } from "@views/components/access-control/permission-gate"
import {
   Badge,
   Button,
   Card,
   CardContent,
   CardDescription,
   CardHeader,
   CardTitle,
} from "@views/components/ui"

/**
 * Props accepted by the AccessRolesCard component.
 */
export interface AccessRolesCardProperties {
   readonly roles: readonly AccessRoleWithPermissions[]
   readonly grantedPermissions: readonly PermissionCode[]
}

/**
 * Displays persisted PBAC role bundles and their assigned permission codes,
 * with an `access-control:manage`-gated starter-role seeding action.
 */
export function AccessRolesCard({ roles, grantedPermissions }: AccessRolesCardProperties) {
   const [seedState, submitSeedAction, isSeedingRoles] = useServerFormAction(
      seedDefaultAccessRolesAction,
      INITIAL_AUTH_ACTION_STATE
   )

   return (
      <Card>
         <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
               <div className="flex items-center gap-2">
                  <Shield className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                  <CardTitle>Access roles</CardTitle>
               </div>

               <PermissionGate
                  grantedPermissions={grantedPermissions}
                  requiredPermission={PERMISSION_CODES.ACCESS_CONTROL_MANAGE}
               >
                  <form action={submitSeedAction}>
                     <Button type="submit" variant="secondary" size="sm" isLoading={isSeedingRoles}>
                        Seed starter roles
                     </Button>
                  </form>
               </PermissionGate>
            </div>
            <CardDescription>
               Persisted PBAC role bundles mapping named roles to explicit sets of granular
               permissions.
            </CardDescription>
         </CardHeader>

         <CardContent className="space-y-4">
            <ActionStatusFeedback
               actionState={seedState}
               successTitle="Starter roles ready"
               errorTitle="Could not seed roles"
            />

            {roles.length > 0 ? (
               <div className="space-y-3">
                  {roles.map((accessRole) => (
                     <div
                        key={accessRole.id}
                        className="space-y-3 rounded-xl border border-hairline bg-surface p-4"
                     >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                           <div>
                              <h3 className="text-sm font-semibold text-ink-primary">
                                 {accessRole.name}
                              </h3>
                              <p className="text-xs text-ink-secondary">{accessRole.description}</p>
                           </div>
                           <Badge variant="default">
                              {accessRole.permissionCodes.length} permissions
                           </Badge>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                           {accessRole.permissionCodes.map((permissionCode) => (
                              <Badge key={permissionCode} variant="outline" className="font-mono">
                                 {permissionCode}
                              </Badge>
                           ))}
                        </div>
                     </div>
                  ))}
               </div>
            ) : (
               <p className="text-sm text-ink-secondary">
                  No custom access roles have been seeded yet. Users receive baseline self-service
                  permissions until roles are created and assigned.
               </p>
            )}
         </CardContent>
      </Card>
   )
}
