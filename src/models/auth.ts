import { z } from "zod"

/**
 * Represents a minimal authenticated user entity decoupled from the underlying
 * authentication provider or ORM schema.
 */
export interface AuthUser {
   readonly id: string
   readonly email: string
   readonly name: string | null
   readonly emailVerified: boolean
   readonly image: string | null
}

/**
 * Represents an active authentication session returned to high-level services
 * and ViewModels.
 */
export interface AuthSession {
   readonly sessionId: string
   readonly userId: string
   readonly expiresAt: Date
}

/**
 * Combines the authenticated user and active session metadata for presentation
 * and authorization checks.
 */
export interface AuthSessionSnapshot {
   readonly user: AuthUser
   readonly session: AuthSession
}

/**
 * Zod v4 schema validating outbound transactional authentication emails before
 * dispatching to an EmailService adapter.
 */
export const emailMessageSchema = z.object({
   recipientEmail: z.email(),
   subject: z.string().min(1).max(200),
   htmlBody: z.string().min(1),
   textBody: z.string().min(1).optional(),
})

/**
 * Validated payload passed to any EmailService adapter.
 */
export type EmailMessage = z.infer<typeof emailMessageSchema>

/**
 * Standardized outcome returned by every EmailService implementation.
 */
export interface EmailDeliveryResult {
   readonly delivered: boolean
   readonly provider: "console" | "resend"
   readonly messageId: string | null
   readonly errorMessage: string | null
}

/**
 * Represents a single architectural layer status item rendered on the
 * foundation overview page.
 */
export interface ArchitectureLayerItem {
   readonly layerName: string
   readonly directoryPath: string
   readonly responsibility: string
}

/**
 * Presentation model describing the current Better Auth MVVM foundation state.
 */
export interface FoundationOverviewModel {
   readonly applicationTitle: string
   readonly subtitle: string
   readonly authEndpointPath: string
   readonly environmentMode: string
   readonly emailProviderLabel: string
   readonly architectureLayers: readonly ArchitectureLayerItem[]
}
