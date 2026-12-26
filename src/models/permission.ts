/**
 * Centralized granular permission codes used across routes, server actions,
 * and UI controls instead of hardcoded role strings.
 */
export const PERMISSION_CODES = {
   PROFILE_READ: "profile:read",
   PROFILE_UPDATE: "profile:update",
   SECURITY_MANAGE: "security:manage",
   SESSIONS_MANAGE: "sessions:manage",
   ACCESS_CONTROL_READ: "access-control:read",
   ACCESS_CONTROL_MANAGE: "access-control:manage",
   ORGANIZATION_CREATE: "organization:create",
   ORGANIZATION_READ: "organization:read",
   ORGANIZATION_MEMBERS_INVITE: "organization:members:invite",
   ORGANIZATION_MEMBERS_MANAGE: "organization:members:manage",
} as const

/**
 * Union type of all supported granular permission identifiers.
 */
export type PermissionCode = (typeof PERMISSION_CODES)[keyof typeof PERMISSION_CODES]

/**
 * Immutable set of permissions evaluated by authorization guards.
 */
export type PermissionSet = ReadonlySet<PermissionCode>

/**
 * Functional domain category grouping related granular permissions for display
 * in access-control settings and role management views.
 */
export type PermissionCategory = "profile" | "security" | "access-control" | "organization"

/**
 * Descriptive metadata for a single granular permission in the catalog.
 */
export interface PermissionDefinition {
   readonly code: PermissionCode
   readonly label: string
   readonly description: string
   readonly category: PermissionCategory
}

/**
 * Complete catalog of all granular permissions supported by the application.
 * Used for database seeding, access-control UI rendering, and audit displays.
 */
export const PERMISSION_CATALOG: readonly PermissionDefinition[] = [
   {
      code: PERMISSION_CODES.PROFILE_READ,
      label: "Read profile",
      description: "View personal profile details and account metadata.",
      category: "profile",
   },
   {
      code: PERMISSION_CODES.PROFILE_UPDATE,
      label: "Update profile",
      description: "Edit personal profile name, avatar, and account preferences.",
      category: "profile",
   },
   {
      code: PERMISSION_CODES.SECURITY_MANAGE,
      label: "Manage security",
      description: "Configure password changes, two-factor authentication, and passkeys.",
      category: "security",
   },
   {
      code: PERMISSION_CODES.SESSIONS_MANAGE,
      label: "Manage sessions",
      description: "Inspect active device sessions and revoke individual or all sessions.",
      category: "security",
   },
   {
      code: PERMISSION_CODES.ACCESS_CONTROL_READ,
      label: "Read access control",
      description: "View access roles, permission mappings, and role assignments.",
      category: "access-control",
   },
   {
      code: PERMISSION_CODES.ACCESS_CONTROL_MANAGE,
      label: "Manage access control",
      description: "Assign or revoke granular access roles for users and organizations.",
      category: "access-control",
   },
   {
      code: PERMISSION_CODES.ORGANIZATION_CREATE,
      label: "Create organizations",
      description: "Create new multi-tenant organization workspaces.",
      category: "organization",
   },
   {
      code: PERMISSION_CODES.ORGANIZATION_READ,
      label: "Read organizations",
      description: "View organizations the user belongs to and switch active workspaces.",
      category: "organization",
   },
   {
      code: PERMISSION_CODES.ORGANIZATION_MEMBERS_INVITE,
      label: "Invite organization members",
      description: "Send and cancel email invitations for an organization workspace.",
      category: "organization",
   },
   {
      code: PERMISSION_CODES.ORGANIZATION_MEMBERS_MANAGE,
      label: "Manage organization members",
      description: "Update member roles and remove members from an organization workspace.",
      category: "organization",
   },
] as const

/**
 * Baseline self-service permissions granted to every authenticated user when
 * no custom PBAC role assignments exist in the database yet.
 */
export const DEFAULT_AUTHENTICATED_PERMISSIONS: readonly PermissionCode[] = [
   PERMISSION_CODES.PROFILE_READ,
   PERMISSION_CODES.PROFILE_UPDATE,
   PERMISSION_CODES.SECURITY_MANAGE,
   PERMISSION_CODES.SESSIONS_MANAGE,
   PERMISSION_CODES.ORGANIZATION_CREATE,
   PERMISSION_CODES.ORGANIZATION_READ,
] as const

/**
 * Represents a persisted access role paired with its resolved granular
 * permission codes.
 */
export interface AccessRoleWithPermissions {
   readonly id: string
   readonly name: string
   readonly description: string
   readonly permissionCodes: readonly PermissionCode[]
}

/**
 * Represents a role assignment granting an AccessRole to a user globally or
 * within a specific organization workspace.
 */
export interface UserRoleAssignment {
   readonly id: string
   readonly userId: string
   readonly roleId: string
   readonly organizationId: string | null
   readonly assignedAt: Date
}

const VALID_PERMISSION_CODE_SET: ReadonlySet<string> = new Set<string>(
   Object.values(PERMISSION_CODES)
)

/**
 * Type guard verifying whether an arbitrary string stored in the database
 * matches a known granular PermissionCode from PERMISSION_CODES.
 */
export function isPermissionCode(candidateCode: string): candidateCode is PermissionCode {
   return VALID_PERMISSION_CODE_SET.has(candidateCode)
}

/**
 * Evaluates whether a granted permission set satisfies a single required
 * permission code. Used by server handlers and ViewModel presentation guards.
 */
export function hasPermission(
   grantedPermissions: PermissionSet,
   requiredPermission: PermissionCode
): boolean {
   return grantedPermissions.has(requiredPermission)
}

/**
 * Evaluates whether a granted permission set satisfies every permission code
 * in the required list. Returns true when the required list is empty.
 */
export function hasAllPermissions(
   grantedPermissions: PermissionSet,
   requiredPermissions: readonly PermissionCode[]
): boolean {
   return requiredPermissions.every((requiredPermission) =>
      grantedPermissions.has(requiredPermission)
   )
}

/**
 * Evaluates whether a granted permission set satisfies at least one permission
 * code in the required list. Returns false when the required list is empty.
 */
export function hasAnyPermission(
   grantedPermissions: PermissionSet,
   requiredPermissions: readonly PermissionCode[]
): boolean {
   return requiredPermissions.some((requiredPermission) =>
      grantedPermissions.has(requiredPermission)
   )
}
