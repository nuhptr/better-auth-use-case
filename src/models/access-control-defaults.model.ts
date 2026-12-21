import { PERMISSION_CATALOG, PERMISSION_CODES, type PermissionCode } from "@models/permission.model"

/**
 * Declarative blueprint defining a starter PBAC access role and its associated
 * granular permission codes for idempotent catalog seeding.
 */
export interface StarterAccessRoleBlueprint {
   readonly name: string
   readonly description: string
   readonly permissionCodes: readonly PermissionCode[]
}

/**
 * Canonical role name for the full-privilege PBAC security administrator role
 * bootstrapped onto the initial system operator when zero assignments exist.
 */
export const SECURITY_ADMINISTRATOR_ROLE_NAME = "Security Administrator"

/**
 * Default starter PBAC access roles synced into the database by the
 * access-control seeding workflow.
 */
export const STARTER_ACCESS_ROLES: readonly StarterAccessRoleBlueprint[] = [
   {
      name: "Standard Member",
      description:
         "Self-service access to personal profile settings, security controls, sessions, and organization reading.",
      permissionCodes: [
         PERMISSION_CODES.PROFILE_READ,
         PERMISSION_CODES.PROFILE_UPDATE,
         PERMISSION_CODES.SECURITY_MANAGE,
         PERMISSION_CODES.SESSIONS_MANAGE,
         PERMISSION_CODES.ORGANIZATION_READ,
      ],
   },
   {
      name: "Workspace Coordinator",
      description:
         "Creates and manages multi-tenant organization workspaces, member invitations, and read-only access-control inspection.",
      permissionCodes: [
         PERMISSION_CODES.PROFILE_READ,
         PERMISSION_CODES.PROFILE_UPDATE,
         PERMISSION_CODES.SECURITY_MANAGE,
         PERMISSION_CODES.SESSIONS_MANAGE,
         PERMISSION_CODES.ACCESS_CONTROL_READ,
         PERMISSION_CODES.ORGANIZATION_CREATE,
         PERMISSION_CODES.ORGANIZATION_READ,
         PERMISSION_CODES.ORGANIZATION_MEMBERS_INVITE,
         PERMISSION_CODES.ORGANIZATION_MEMBERS_MANAGE,
      ],
   },
   {
      name: SECURITY_ADMINISTRATOR_ROLE_NAME,
      description:
         "Full granular permission set including access-control role management across users and workspaces.",
      permissionCodes: PERMISSION_CATALOG.map((permissionDefinition) => permissionDefinition.code),
   },
]
