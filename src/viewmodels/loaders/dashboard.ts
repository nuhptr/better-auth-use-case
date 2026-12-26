import { createServerFn } from "@tanstack/react-start"
import type { AuthSessionSnapshot } from "@models/auth"
import type { PermissionCode } from "@models/permission"
import { prismaPermissionService } from "@services/adapters/permission"
import { requireAuthenticatedSession } from "@services/guards/session"

/**
 * Serialized loader payload for the protected dashboard overview route.
 */
export interface DashboardLoaderData {
   readonly sessionSnapshot: AuthSessionSnapshot
   readonly grantedPermissions: readonly PermissionCode[]
}

/**
 * Server-side route loader resolving the authenticated session snapshot and
 * granted granular PBAC permissions for the dashboard overview screen.
 */
export const getDashboardLoader = createServerFn({ method: "GET" }).handler(
   async (): Promise<DashboardLoaderData> => {
      const sessionSnapshot = await requireAuthenticatedSession()
      const grantedPermissionSet = await prismaPermissionService.getUserPermissions(
         sessionSnapshot.user.id
      )

      return {
         sessionSnapshot,
         grantedPermissions: Array.from(grantedPermissionSet),
      }
   }
)
