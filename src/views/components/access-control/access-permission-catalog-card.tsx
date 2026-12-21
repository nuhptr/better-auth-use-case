"use client"

import {
   PERMISSION_CATALOG,
   type PermissionCategory,
   type PermissionCode,
   type PermissionDefinition,
} from "@models/permission.model"
import { AccessPermissionCategoryTable } from "@views/components/access-control/access-permission-category-table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@views/components/ui"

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
 * Props accepted by the AccessPermissionCatalogCard component.
 */
export interface AccessPermissionCatalogCardProperties {
   readonly grantedPermissions: readonly PermissionCode[]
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
 * Renders the complete centralized PBAC permission catalog grouped by domain,
 * highlighting which permission codes are granted to the signed-in session.
 */
export function AccessPermissionCatalogCard({
   grantedPermissions,
}: AccessPermissionCatalogCardProperties) {
   const grantedPermissionSet = new Set<PermissionCode>(grantedPermissions)
   const groupedCatalog = groupPermissionsByCategory(PERMISSION_CATALOG)

   return (
      <Card>
         <CardHeader>
            <CardTitle>Permission catalog</CardTitle>
            <CardDescription>
               Complete registry of centralized granular permission codes grouped by domain.
            </CardDescription>
         </CardHeader>

         <CardContent className="space-y-6">
            {groupedCatalog.map((categoryGroup) => (
               <AccessPermissionCategoryTable
                  key={categoryGroup.category}
                  categoryLabel={categoryGroup.label}
                  items={categoryGroup.items}
                  grantedPermissionSet={grantedPermissionSet}
               />
            ))}
         </CardContent>
      </Card>
   )
}
