import type { ReactNode } from "react"
import { hasPermission, type PermissionCode } from "@models/permission.model"

/**
 * Props accepted by the declarative PermissionGate authorization component.
 */
export interface PermissionGateProperties {
   readonly grantedPermissions: readonly PermissionCode[]
   readonly requiredPermission: PermissionCode
   readonly fallback?: ReactNode
   readonly children: ReactNode
}

/**
 * Declarative UI authorization gate that evaluates granular PBAC permissions
 * via `hasPermission` instead of checking hardcoded role strings. Renders
 * `children` when authorized or `fallback` otherwise.
 */
export function PermissionGate({
   grantedPermissions,
   requiredPermission,
   fallback = null,
   children,
}: PermissionGateProperties) {
   const grantedPermissionSet = new Set<PermissionCode>(grantedPermissions)

   if (!hasPermission(grantedPermissionSet, requiredPermission)) {
      return <>{fallback}</>
   }

   return <>{children}</>
}
