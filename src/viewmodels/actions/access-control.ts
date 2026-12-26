/**
 * Barrel facade re-exporting all PBAC access-control TanStack Start server
 * functions from their focused single-responsibility modules.
 */
export { seedDefaultAccessRolesAction } from "./access-control/seed"
export { assignRoleAction } from "./access-control/assign"
export { revokeRoleAssignmentAction } from "./access-control/revoke"
