"use client"

import {
   PERMISSION_CODES,
   type AccessRoleWithPermissions,
   type PermissionCode,
} from "@models/permission.model"
import type { AccessControlUserSummary } from "@models/settings.model"
import { AccessBootstrapCard } from "@views/components/access-control/access-bootstrap-card"
import { AccessDirectoryRestrictedCard } from "@views/components/access-control/access-directory-restricted-card"
import { AccessEffectivePermissionsCard } from "@views/components/access-control/access-effective-permissions-card"
import { AccessPermissionCatalogCard } from "@views/components/access-control/access-permission-catalog-card"
import { AccessRoleAssignmentsCard } from "@views/components/access-control/access-role-assignments-card"
import { AccessRolesCard } from "@views/components/access-control/access-roles-card"
import { PermissionGate } from "@views/components/access-control/permission-gate"

/**
 * Props accepted by the granular Permission-Based Access Control administration view.
 */
export interface AccessControlSectionProperties {
   readonly grantedPermissions: readonly PermissionCode[]
   readonly roles: readonly AccessRoleWithPermissions[]
   readonly users: readonly AccessControlUserSummary[]
   readonly canBootstrapAccessControl?: boolean
}

/**
 * Minimalist Permission-Based Access Control (PBAC) administration orchestrator
 * composing effective permissions, starter bootstrap, role bundles, user
 * assignments, and the centralized permission catalog.
 */
export function AccessControlSection({
   grantedPermissions,
   roles,
   users,
   canBootstrapAccessControl = false,
}: AccessControlSectionProperties) {
   return (
      <div className="space-y-6">
         <AccessEffectivePermissionsCard grantedPermissions={grantedPermissions} />

         {roles.length === 0 && canBootstrapAccessControl ? <AccessBootstrapCard /> : null}

         <PermissionGate
            grantedPermissions={grantedPermissions}
            requiredPermission={PERMISSION_CODES.ACCESS_CONTROL_READ}
            fallback={<AccessDirectoryRestrictedCard />}
         >
            <AccessRolesCard roles={roles} grantedPermissions={grantedPermissions} />
            <AccessRoleAssignmentsCard
               roles={roles}
               users={users}
               grantedPermissions={grantedPermissions}
            />
         </PermissionGate>

         <AccessPermissionCatalogCard grantedPermissions={grantedPermissions} />
      </div>
   )
}
