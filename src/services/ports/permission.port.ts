import type {
   AccessRoleWithPermissions,
   PermissionCode,
   PermissionSet,
   UserRoleAssignment,
} from "@models/permission.model"

/**
 * Port interface for granular Permission-Based Access Control (PBAC).
 * High-level route guards, Server Actions, and ViewModels depend on this
 * interface rather than concrete Prisma queries or hardcoded role strings.
 */
export interface PermissionService {
   /**
    * Resolves the effective set of granular permission codes granted to a user,
    * optionally scoped to an active organization workspace.
    */
   getUserPermissions(userId: string, organizationId?: string | null): Promise<PermissionSet>

   /**
    * Evaluates whether a user holds a specific granular permission code,
    * optionally scoped to an active organization workspace.
    */
   hasUserPermission(
      userId: string,
      permissionCode: PermissionCode,
      organizationId?: string | null
   ): Promise<boolean>

   /**
    * Lists all configured access roles together with their assigned granular
    * permission codes for access-control administration views.
    */
   listRolesWithPermissions(): Promise<readonly AccessRoleWithPermissions[]>

   /**
    * Assigns an access role to a user globally or within a specific
    * organization workspace and returns the created or existing assignment.
    */
   assignRoleToUser(
      userId: string,
      roleId: string,
      organizationId?: string | null
   ): Promise<UserRoleAssignment>

   /**
    * Revokes an existing user-to-role assignment by its unique assignment ID.
    */
   revokeRoleFromUser(assignmentId: string): Promise<void>
}
