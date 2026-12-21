"use client"

import { Users } from "lucide-react"
import {
   PERMISSION_CODES,
   type AccessRoleWithPermissions,
   type PermissionCode,
} from "@models/permission.model"
import type { AccessControlUserSummary } from "@models/settings.model"
import { AccessRoleAssignForm } from "@views/components/access-control/access-role-assign-form"
import { AccessRoleAssignmentRow } from "@views/components/access-control/access-role-assignment-row"
import { PermissionGate } from "@views/components/access-control/permission-gate"
import {
   Alert,
   Card,
   CardContent,
   CardDescription,
   CardHeader,
   CardTitle,
} from "@views/components/ui"

/**
 * Props accepted by the AccessRoleAssignmentsCard component.
 */
export interface AccessRoleAssignmentsCardProperties {
   readonly roles: readonly AccessRoleWithPermissions[]
   readonly users: readonly AccessControlUserSummary[]
   readonly grantedPermissions: readonly PermissionCode[]
}

/**
 * Renders the user role assignments directory card with a
 * `access-control:manage`-gated assignment form and per-user role rows.
 */
export function AccessRoleAssignmentsCard({
   roles,
   users,
   grantedPermissions,
}: AccessRoleAssignmentsCardProperties) {
   return (
      <Card>
         <CardHeader>
            <div className="flex items-center gap-2">
               <Users className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
               <CardTitle>User role assignments</CardTitle>
            </div>
            <CardDescription>
               Grant or revoke granular PBAC access roles for workspace users.
            </CardDescription>
         </CardHeader>

         <CardContent className="space-y-6">
            <PermissionGate
               grantedPermissions={grantedPermissions}
               requiredPermission={PERMISSION_CODES.ACCESS_CONTROL_MANAGE}
               fallback={
                  <Alert tone="info" title="Management controls hidden">
                     Assigning or revoking roles requires the{" "}
                     <code className="font-mono text-xs">
                        {PERMISSION_CODES.ACCESS_CONTROL_MANAGE}
                     </code>{" "}
                     permission.
                  </Alert>
               }
            >
               <AccessRoleAssignForm roles={roles} users={users} />
            </PermissionGate>

            {users.length > 0 ? (
               <ul className="divide-y divide-hairline rounded-xl border border-hairline">
                  {users.map((userSummary) => (
                     <AccessRoleAssignmentRow
                        key={userSummary.id}
                        userSummary={userSummary}
                        grantedPermissions={grantedPermissions}
                     />
                  ))}
               </ul>
            ) : (
               <p className="text-sm text-ink-secondary">No users found in the workspace.</p>
            )}
         </CardContent>
      </Card>
   )
}
