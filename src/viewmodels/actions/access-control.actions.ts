/**
 * Barrel facade re-exporting all PBAC access-control Server Actions from their
 * focused single-responsibility action modules.
 */
export { seedDefaultAccessRolesAction } from "./access-control/seed.action"
export { assignRoleAction } from "./access-control/assign.action"
export { revokeRoleAssignmentAction } from "./access-control/revoke.action"
