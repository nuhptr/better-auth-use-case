import { z } from "zod"
import type { AuthUser } from "@models/auth.model"

/**
 * Zod v4 validation schema for updating the authenticated user's profile
 * display name and email address from account settings.
 */
export const updateProfileSchema = z.object({
   name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(100, "Name must be 100 characters or fewer"),
   email: z.email("Enter a valid email address").trim().toLowerCase(),
})

/**
 * Validated input type for updating user profile details.
 */
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>

/**
 * Zod v4 validation schema for rotating an authenticated user's credential
 * password with confirmation matching and optional session revocation.
 */
export const changePasswordSchema = z
   .object({
      currentPassword: z.string().min(1, "Current password is required"),
      newPassword: z
         .string()
         .min(8, "New password must be at least 8 characters")
         .max(128, "New password must be 128 characters or fewer"),
      confirmPassword: z.string().min(1, "Please confirm your new password"),
      revokeOtherSessions: z.boolean().optional(),
   })
   .refine((parsedInput) => parsedInput.newPassword === parsedInput.confirmPassword, {
      path: ["confirmPassword"],
      message: "Passwords do not match",
   })

/**
 * Validated input type for changing an account password.
 */
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>

/**
 * Zod v4 validation schema for unlinking an external OAuth provider account
 * from the authenticated user's profile.
 */
export const unlinkAccountSchema = z.object({
   providerId: z.string().trim().min(1, "Provider identifier is required"),
   accountId: z.string().optional(),
})

/**
 * Validated input type for unlinking a connected provider account.
 */
export type UnlinkAccountInput = z.infer<typeof unlinkAccountSchema>

/**
 * Zod v4 validation schema for granting an access role to a user globally or
 * scoped to a specific organization workspace.
 */
export const assignRoleSchema = z.object({
   userId: z.string().trim().min(1, "User selection is required"),
   roleId: z.string().trim().min(1, "Role selection is required"),
   organizationId: z.string().optional(),
})

/**
 * Validated input type for assigning a PBAC access role to a user.
 */
export type AssignRoleInput = z.infer<typeof assignRoleSchema>

/**
 * Zod v4 validation schema for revoking an existing user-to-role assignment.
 */
export const revokeRoleAssignmentSchema = z.object({
   assignmentId: z.string().trim().min(1, "Assignment identifier is required"),
})

/**
 * Validated input type for revoking a PBAC role assignment.
 */
export type RevokeRoleAssignmentInput = z.infer<typeof revokeRoleAssignmentSchema>

/**
 * Presentation summary of a single authentication provider account linked to
 * the current user.
 */
export interface LinkedAccountSummary {
   readonly id: string
   readonly providerId: string
   readonly accountId: string
   readonly createdAt: string
}

/**
 * Complete read model rendered by the account profile and security settings
 * screen, combining profile metadata, credential status, 2FA enrollment, and
 * connected provider accounts.
 */
export interface AccountSettingsSnapshot {
   readonly user: AuthUser
   readonly hasCredentialPassword: boolean
   readonly twoFactorEnabled: boolean
   readonly linkedAccounts: readonly LinkedAccountSummary[]
}

/**
 * Presentation summary of a user and their current PBAC access-role
 * assignments for the access-control administration view.
 */
export interface AccessControlUserSummary {
   readonly id: string
   readonly name: string
   readonly email: string
   readonly assignments: readonly {
      readonly assignmentId: string
      readonly roleId: string
      readonly roleName: string
      readonly organizationId: string | null
   }[]
}
