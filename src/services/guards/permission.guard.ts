import { hasPermission, type PermissionCode, type PermissionSet } from "@models/permission.model"
import type { AuthSessionSnapshot } from "@models/auth.model"
import { prismaPermissionService } from "@services/adapters/permission.adapter"
import { requireAuthenticatedSession } from "@services/guards/session.guard"
import type { PermissionService } from "@services/ports/permission.port"

/**
 * Outcome returned by server-side granular PBAC authorization guards,
 * pairing the authorization decision with the verified session snapshot and
 * the caller's resolved permission set.
 */
export interface PermissionGuardResult {
   readonly authorized: boolean
   readonly sessionSnapshot: AuthSessionSnapshot
   readonly grantedPermissions: PermissionSet
}

/**
 * Domain error raised when an authenticated user lacks a required granular
 * PBAC permission code for a protected server operation.
 */
export class PermissionDeniedError extends Error {
   readonly requiredPermission: PermissionCode
   readonly userId: string

   /**
    * Constructs a PermissionDeniedError identifying the missing granular
    * permission code and the requesting user.
    */
   constructor(requiredPermission: PermissionCode, userId: string) {
      super(`Missing required permission "${requiredPermission}".`)
      this.name = "PermissionDeniedError"
      this.requiredPermission = requiredPermission
      this.userId = userId
   }
}

/**
 * Evaluates whether the currently authenticated user holds a specific granular
 * permission code, optionally scoped to an organization workspace. Redirects
 * unauthenticated visitors to sign-in via `requireAuthenticatedSession`.
 */
export async function evaluatePermission(
   requiredPermission: PermissionCode,
   organizationId?: string,
   permissionService: PermissionService = prismaPermissionService
): Promise<PermissionGuardResult> {
   const sessionSnapshot = await requireAuthenticatedSession()
   const grantedPermissions = await permissionService.getUserPermissions(
      sessionSnapshot.user.id,
      organizationId ?? null
   )
   const authorized = hasPermission(grantedPermissions, requiredPermission)

   return {
      authorized,
      sessionSnapshot,
      grantedPermissions,
   }
}

/**
 * Enforces that the currently authenticated user holds a required granular
 * permission code, throwing `PermissionDeniedError` when authorization fails.
 */
export async function requirePermissionOrThrow(
   requiredPermission: PermissionCode,
   organizationId?: string,
   permissionService: PermissionService = prismaPermissionService
): Promise<PermissionGuardResult> {
   const guardResult = await evaluatePermission(
      requiredPermission,
      organizationId,
      permissionService
   )

   if (!guardResult.authorized) {
      throw new PermissionDeniedError(requiredPermission, guardResult.sessionSnapshot.user.id)
   }

   return guardResult
}
