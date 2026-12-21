"use client"

import {
   hasPermission,
   type PermissionCode,
   type PermissionDefinition,
} from "@models/permission.model"
import { Badge } from "@views/components/ui"

/**
 * Props accepted by the AccessPermissionCategoryTable component.
 */
export interface AccessPermissionCategoryTableProperties {
   readonly categoryLabel: string
   readonly items: readonly PermissionDefinition[]
   readonly grantedPermissionSet: ReadonlySet<PermissionCode>
}

/**
 * Renders a single domain category section and accessible table of centralized
 * PBAC permission definitions with their granted status for the current user.
 */
export function AccessPermissionCategoryTable({
   categoryLabel,
   items,
   grantedPermissionSet,
}: AccessPermissionCategoryTableProperties) {
   return (
      <div className="space-y-2.5">
         <h3 className="font-mono text-[11px] font-medium tracking-widest text-ink-muted uppercase">
            {categoryLabel}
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
                  {items.map((permissionDefinition) => {
                     const isGranted = hasPermission(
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
                              <Badge variant={isGranted ? "success" : "outline"}>
                                 {isGranted ? "Granted" : "Not granted"}
                              </Badge>
                           </td>
                        </tr>
                     )
                  })}
               </tbody>
            </table>
         </div>
      </div>
   )
}
