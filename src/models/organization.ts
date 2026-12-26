import { z } from "zod"

/**
 * Zod v4 validation schema for creating a new multi-tenant organization
 * workspace with a human-readable name and URL-safe slug.
 */
export const createOrganizationSchema = z.object({
   name: z
      .string()
      .trim()
      .min(2, "Organization name must be at least 2 characters")
      .max(80, "Organization name must be 80 characters or fewer"),
   slug: z
      .string()
      .trim()
      .min(2, "Slug must be at least 2 characters")
      .max(60, "Slug must be 60 characters or fewer")
      .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens"),
})

/**
 * Validated input type for creating a multi-tenant organization workspace.
 */
export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>

/**
 * Zod v4 validation schema for inviting a new member to an organization
 * workspace by email address and workspace role.
 */
export const inviteMemberSchema = z.object({
   organizationId: z.string().min(1, "Organization selection is required"),
   email: z.email("Enter a valid email address").trim().toLowerCase(),
   role: z.enum(["member", "admin"]),
})

/**
 * Validated input type for sending an organization member invitation.
 */
export type InviteMemberInput = z.infer<typeof inviteMemberSchema>

/**
 * Zod v4 validation schema for switching the authenticated user's active
 * organization workspace context.
 */
export const switchOrganizationSchema = z.object({
   organizationId: z.string().min(1, "Organization selection is required"),
})

/**
 * Validated input type for switching the active organization workspace.
 */
export type SwitchOrganizationInput = z.infer<typeof switchOrganizationSchema>

/**
 * Zod v4 validation schema for accepting a pending organization workspace
 * invitation by identifier.
 */
export const acceptInvitationSchema = z.object({
   invitationId: z.string().min(1, "Invitation identifier is required"),
})

/**
 * Validated input type for accepting an organization invitation.
 */
export type AcceptInvitationInput = z.infer<typeof acceptInvitationSchema>

/**
 * Zod v4 validation schema for requesting a passwordless Magic Link sign-in
 * email with an optional post-authentication callback URL.
 */
export const magicLinkSignInSchema = z.object({
   email: z.email("Enter a valid email address").trim().toLowerCase(),
   callbackUrl: z.string().optional(),
})

/**
 * Validated input type for requesting a Magic Link sign-in email.
 */
export type MagicLinkSignInInput = z.infer<typeof magicLinkSignInSchema>

/**
 * Presentation summary of a multi-tenant organization workspace to which the
 * authenticated user belongs.
 */
export interface OrganizationSummary {
   readonly id: string
   readonly name: string
   readonly slug: string
   readonly memberRole: string
   readonly createdAt: string
}

/**
 * Presentation summary of a member belonging to the currently active
 * organization workspace.
 */
export interface OrganizationMemberSummary {
   readonly id: string
   readonly userId: string
   readonly userName: string
   readonly userEmail: string
   readonly role: string
   readonly createdAt: string
}

/**
 * Presentation summary of an invitation associated with an organization
 * workspace.
 */
export interface OrganizationInvitationSummary {
   readonly id: string
   readonly organizationId: string
   readonly organizationName: string
   readonly email: string
   readonly role: string
   readonly status: string
   readonly expiresAt: string
}

/**
 * Complete read model rendered by the multi-tenant organizations workspace
 * screen, combining the user's memberships, active workspace context, active
 * member roster, and pending invitations.
 */
export interface OrganizationWorkspaceSnapshot {
   readonly activeOrganizationId: string | null
   readonly organizations: readonly OrganizationSummary[]
   readonly activeMembers: readonly OrganizationMemberSummary[]
   readonly activeInvitations: readonly OrganizationInvitationSummary[]
}
