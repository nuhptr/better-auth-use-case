"use client"

import { useActionState } from "react"
import { Key, Shield, Users } from "lucide-react"
import { INITIAL_AUTH_ACTION_STATE } from "@models/auth-forms.model"
import {
   PERMISSION_CATALOG,
   PERMISSION_CODES,
   hasPermission,
   type AccessRoleWithPermissions,
   type PermissionCategory,
   type PermissionCode,
   type PermissionDefinition,
} from "@models/permission.model"
import type { AccessControlUserSummary } from "@models/settings.model"
import {
   assignRoleAction,
   revokeRoleAssignmentAction,
   seedDefaultAccessRolesAction,
} from "@viewmodels/actions/access-control.actions"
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
   Label,
} from "@views/components/ui"

/**
 * Props accepted by the granular Permission-Based Access Control administration view.
 */
export interface AccessControlSectionProperties {
   readonly grantedPermissions: readonly PermissionCode[]
   readonly roles: readonly AccessRoleWithPermissions[]
   readonly users: readonly AccessControlUserSummary[]
   readonly canBootstrapAccessControl?: boolean
}

const PERMISSION_CATEGORY_LABELS: Record<PermissionCategory, string> = {
   profile: "Profile",
   security: "Security & Sessions",
   "access-control": "Access Control",
   organization: "Organizations",
}

const PERMISSION_CATEGORY_ORDER: readonly PermissionCategory[] = [
   "profile",
   "security",
   "access-control",
   "organization",
]

/**
 * Props accepted by the isolated RevokeRoleAssignmentButton sub-component.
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
   const [revokeState, submitRevokeAction, isRevoking] = useActionState(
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
 * Groups the centralized PERMISSION_CATALOG into ordered domain categories for
 * scannable presentation in the access-control reference table.
 */
function groupPermissionsByCategory(
   permissionDefinitions: readonly PermissionDefinition[]
): readonly {
   readonly category: PermissionCategory
   readonly label: string
   readonly items: readonly PermissionDefinition[]
}[] {
   return PERMISSION_CATEGORY_ORDER.map((categoryKey) => ({
      category: categoryKey,
      label: PERMISSION_CATEGORY_LABELS[categoryKey],
      items: permissionDefinitions.filter(
         (permissionDefinition) => permissionDefinition.category === categoryKey
      ),
   }))
}

/**
 * Minimalist Permission-Based Access Control (PBAC) administration view
 * displaying effective permissions for the signed-in user, the full permission
 * catalog, defined roles, starter role seeding, and user role assignments gated
 * strictly by `PERMISSION_CODES.ACCESS_CONTROL_MANAGE`.
 */
export function AccessControlSection({
   grantedPermissions,
   roles,
   users,
   canBootstrapAccessControl = false,
}: AccessControlSectionProperties) {
   const [seedState, submitSeedAction, isSeedingRoles] = useActionState(
      seedDefaultAccessRolesAction,
      INITIAL_AUTH_ACTION_STATE
   )
   const [assignState, submitAssignAction, isAssigningRole] = useActionState(
      assignRoleAction,
      INITIAL_AUTH_ACTION_STATE
   )

   const grantedPermissionSet = new Set<PermissionCode>(grantedPermissions)
   const groupedCatalog = groupPermissionsByCategory(PERMISSION_CATALOG)
   const userSelectionError = assignState.fieldErrors?.userId
   const roleSelectionError = assignState.fieldErrors?.roleId

   return (
      <div className="space-y-6">
         <Card>
            <CardHeader>
               <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                     <Key className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                     <CardTitle>Your effective permissions</CardTitle>
                  </div>
                  <Badge variant="default">{grantedPermissions.length} granted</Badge>
               </div>
               <CardDescription>
                  Authorization across routes, server actions, and UI controls is evaluated against
                  these granular permission codes rather than hardcoded role names.
               </CardDescription>
            </CardHeader>

            <CardContent>
               {grantedPermissions.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                     {grantedPermissions.map((permissionCode) => (
                        <Badge key={permissionCode} variant="outline" className="font-mono">
                           {permissionCode}
                        </Badge>
                     ))}
                  </div>
               ) : (
                  <p className="text-sm text-ink-secondary">
                     No granular permissions are currently granted to your session.
                  </p>
               )}
            </CardContent>
         </Card>

         {roles.length === 0 && canBootstrapAccessControl ? (
            <Card>
               <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                     <div className="flex items-center gap-2">
                        <Shield className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                        <CardTitle>Initialize access control</CardTitle>
                     </div>

                     <form action={submitSeedAction}>
                        <Button
                           type="submit"
                           variant="secondary"
                           size="sm"
                           isLoading={isSeedingRoles}
                        >
                           Seed starter roles
                        </Button>
                     </form>
                  </div>
                  <CardDescription>
                     No PBAC role assignments exist in this workspace yet. Run the one-time
                     bootstrap to seed starter roles and assign the initial administrator role.
                  </CardDescription>
               </CardHeader>

               <CardContent className="space-y-4">
                  {seedState.status === "success" && seedState.message ? (
                     <Alert tone="success" title="Starter roles ready">
                        {seedState.message}
                     </Alert>
                  ) : null}

                  {seedState.status === "error" && seedState.message ? (
                     <Alert tone="error" title="Could not seed roles">
                        {seedState.message}
                     </Alert>
                  ) : null}
               </CardContent>
            </Card>
         ) : null}

         <PermissionGate
            grantedPermissions={grantedPermissions}
            requiredPermission={PERMISSION_CODES.ACCESS_CONTROL_READ}
            fallback={
               <Card>
                  <CardHeader>
                     <div className="flex items-center gap-2">
                        <Shield className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                        <CardTitle>Roles &amp; user assignments</CardTitle>
                     </div>
                     <CardDescription>
                        Workspace role definitions and user assignment directory.
                     </CardDescription>
                  </CardHeader>
                  <CardContent>
                     <Alert tone="info" title="Access control directory restricted">
                        Viewing persisted access roles and workspace user assignments requires the{" "}
                        <code className="font-mono text-xs">
                           {PERMISSION_CODES.ACCESS_CONTROL_READ}
                        </code>{" "}
                        permission.
                     </Alert>
                  </CardContent>
               </Card>
            }
         >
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
                           <Button
                              type="submit"
                              variant="secondary"
                              size="sm"
                              isLoading={isSeedingRoles}
                           >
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
                  {seedState.status === "success" && seedState.message ? (
                     <Alert tone="success" title="Starter roles ready">
                        {seedState.message}
                     </Alert>
                  ) : null}

                  {seedState.status === "error" && seedState.message ? (
                     <Alert tone="error" title="Could not seed roles">
                        {seedState.message}
                     </Alert>
                  ) : null}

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
                                    <p className="text-xs text-ink-secondary">
                                       {accessRole.description}
                                    </p>
                                 </div>
                                 <Badge variant="default">
                                    {accessRole.permissionCodes.length} permissions
                                 </Badge>
                              </div>

                              <div className="flex flex-wrap gap-1.5">
                                 {accessRole.permissionCodes.map((permissionCode) => (
                                    <Badge
                                       key={permissionCode}
                                       variant="outline"
                                       className="font-mono"
                                    >
                                       {permissionCode}
                                    </Badge>
                                 ))}
                              </div>
                           </div>
                        ))}
                     </div>
                  ) : (
                     <p className="text-sm text-ink-secondary">
                        No custom access roles have been seeded yet. Users receive baseline
                        self-service permissions until roles are created and assigned.
                     </p>
                  )}
               </CardContent>
            </Card>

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
                     <form
                        action={submitAssignAction}
                        className="space-y-4 rounded-xl border border-hairline bg-surface p-4"
                     >
                        {assignState.status === "success" && assignState.message ? (
                           <Alert tone="success" title="Role assigned">
                              {assignState.message}
                           </Alert>
                        ) : null}

                        {assignState.status === "error" && assignState.message ? (
                           <Alert tone="error" title="Could not assign role">
                              {assignState.message}
                           </Alert>
                        ) : null}

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                           <div className="space-y-1.5">
                              <Label htmlFor="access-control-user-select" isRequired>
                                 User
                              </Label>
                              <select
                                 id="access-control-user-select"
                                 name="userId"
                                 required
                                 disabled={isAssigningRole || users.length === 0}
                                 aria-invalid={Boolean(userSelectionError) || undefined}
                                 aria-describedby={
                                    userSelectionError ? "access-control-user-error" : undefined
                                 }
                                 className="h-10 w-full rounded-xl border border-hairline-strong bg-canvas px-3 text-sm text-ink-primary transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:opacity-50"
                              >
                                 <option value="">Select a user</option>
                                 {users.map((userSummary) => (
                                    <option key={userSummary.id} value={userSummary.id}>
                                       {userSummary.name} ({userSummary.email})
                                    </option>
                                 ))}
                              </select>
                              <FieldError
                                 id="access-control-user-error"
                                 errorMessage={userSelectionError}
                              />
                           </div>

                           <div className="space-y-1.5">
                              <Label htmlFor="access-control-role-select" isRequired>
                                 Access role
                              </Label>
                              <select
                                 id="access-control-role-select"
                                 name="roleId"
                                 required
                                 disabled={isAssigningRole || roles.length === 0}
                                 aria-invalid={Boolean(roleSelectionError) || undefined}
                                 aria-describedby={
                                    roleSelectionError ? "access-control-role-error" : undefined
                                 }
                                 className="h-10 w-full rounded-xl border border-hairline-strong bg-canvas px-3 text-sm text-ink-primary transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:opacity-50"
                              >
                                 <option value="">Select a role</option>
                                 {roles.map((accessRole) => (
                                    <option key={accessRole.id} value={accessRole.id}>
                                       {accessRole.name}
                                    </option>
                                 ))}
                              </select>
                              <FieldError
                                 id="access-control-role-error"
                                 errorMessage={roleSelectionError}
                              />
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
                  </PermissionGate>

                  {users.length > 0 ? (
                     <ul className="divide-y divide-hairline rounded-xl border border-hairline">
                        {users.map((userSummary) => (
                           <li
                              key={userSummary.id}
                              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                           >
                              <div className="min-w-0">
                                 <p className="truncate text-sm font-medium text-ink-primary">
                                    {userSummary.name}
                                 </p>
                                 <p className="truncate text-xs text-ink-muted">
                                    {userSummary.email}
                                 </p>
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
                                             requiredPermission={
                                                PERMISSION_CODES.ACCESS_CONTROL_MANAGE
                                             }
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
                        ))}
                     </ul>
                  ) : (
                     <p className="text-sm text-ink-secondary">No users found in the workspace.</p>
                  )}
               </CardContent>
            </Card>
         </PermissionGate>

         <Card>
            <CardHeader>
               <CardTitle>Permission catalog</CardTitle>
               <CardDescription>
                  Complete registry of centralized granular permission codes grouped by domain.
               </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
               {groupedCatalog.map((categoryGroup) => (
                  <div key={categoryGroup.category} className="space-y-2.5">
                     <h3 className="font-mono text-[11px] font-medium tracking-widest text-ink-muted uppercase">
                        {categoryGroup.label}
                     </h3>

                     <div className="overflow-x-auto rounded-xl border border-hairline">
                        <table className="w-full min-w-140 table-fixed border-collapse text-left text-sm">
                           <colgroup>
                              <col className="w-56" />
                              <col />
                              <col className="w-32" />
                           </colgroup>
                           <thead>
                              <tr className="border-b border-hairline bg-surface text-xs font-medium text-ink-secondary">
                                 <th scope="col" className="px-4 py-2.5">
                                    Code
                                 </th>
                                 <th scope="col" className="px-4 py-2.5">
                                    Capability
                                 </th>
                                 <th scope="col" className="px-4 py-2.5 text-right">
                                    Status
                                 </th>
                              </tr>
                           </thead>
                           <tbody className="divide-y divide-hairline">
                              {categoryGroup.items.map((permissionDefinition) => {
                                 const isGrantedToCurrentUser = hasPermission(
                                    grantedPermissionSet,
                                    permissionDefinition.code
                                 )

                                 return (
                                    <tr key={permissionDefinition.code}>
                                       <td className="px-4 py-3 align-top font-mono text-xs break-all text-ink-primary">
                                          {permissionDefinition.code}
                                       </td>
                                       <td className="px-4 py-3 align-top">
                                          <p className="font-medium text-ink-primary">
                                             {permissionDefinition.label}
                                          </p>
                                          <p className="text-xs text-ink-secondary">
                                             {permissionDefinition.description}
                                          </p>
                                       </td>
                                       <td className="px-4 py-3 text-right align-top whitespace-nowrap">
                                          <Badge
                                             variant={
                                                isGrantedToCurrentUser ? "success" : "outline"
                                             }
                                          >
                                             {isGrantedToCurrentUser ? "Granted" : "Not granted"}
                                          </Badge>
                                       </td>
                                    </tr>
                                 )
                              })}
                           </tbody>
                        </table>
                     </div>
                  </div>
               ))}
            </CardContent>
         </Card>
      </div>
   )
}
