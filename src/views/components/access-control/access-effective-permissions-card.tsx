"use client"

import { Key } from "lucide-react"
import type { PermissionCode } from "@models/permission.model"
import {
   Badge,
   Card,
   CardContent,
   CardDescription,
   CardHeader,
   CardTitle,
} from "@views/components/ui"

/**
 * Props accepted by the AccessEffectivePermissionsCard component.
 */
export interface AccessEffectivePermissionsCardProperties {
   readonly grantedPermissions: readonly PermissionCode[]
}

/**
 * Displays the active session's resolved granular permission codes so users
 * can inspect their effective PBAC capabilities at a glance.
 */
export function AccessEffectivePermissionsCard({
   grantedPermissions,
}: AccessEffectivePermissionsCardProperties) {
   return (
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
   )
}
