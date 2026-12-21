"use client"

import { Plus } from "lucide-react"
import { PERMISSION_CODES, type PermissionCode } from "@models/permission.model"
import { OrganizationCreateForm } from "@views/components/organizations/organization-create-form"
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
 * Props accepted by the OrganizationCreateCard component.
 */
export interface OrganizationCreateCardProperties {
   readonly grantedPermissions: readonly PermissionCode[]
}

/**
 * Renders the PBAC-gated organization provisioning card composing
 * `OrganizationCreateForm`.
 */
export function OrganizationCreateCard({ grantedPermissions }: OrganizationCreateCardProperties) {
   return (
      <Card>
         <CardHeader>
            <div className="flex items-center gap-2">
               <Plus className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
               <CardTitle>Create organization</CardTitle>
            </div>
            <CardDescription>
               Provision a new isolated multi-tenant workspace with a unique URL slug.
            </CardDescription>
         </CardHeader>

         <CardContent>
            <PermissionGate
               grantedPermissions={grantedPermissions}
               requiredPermission={PERMISSION_CODES.ORGANIZATION_CREATE}
               fallback={
                  <Alert tone="info" title="Workspace creation restricted">
                     Your current access permissions do not include{" "}
                     <code className="font-mono text-xs">
                        {PERMISSION_CODES.ORGANIZATION_CREATE}
                     </code>
                     .
                  </Alert>
               }
            >
               <OrganizationCreateForm />
            </PermissionGate>
         </CardContent>
      </Card>
   )
}
