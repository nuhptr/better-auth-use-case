import { z } from "zod"

/**
 * Presentation model representing a single active authentication session
 * enriched with parsed device, browser, and operating system metadata.
 */
export interface DeviceSessionItem {
   readonly sessionId: string
   readonly token: string
   readonly isCurrentSession: boolean
   readonly deviceLabel: string
   readonly browserLabel: string
   readonly operatingSystemLabel: string
   readonly ipAddress: string
   readonly createdAt: string
   readonly expiresAt: string
}

/**
 * Zod v4 validation schema for revoking an individual active device session
 * by its opaque Better Auth session token.
 */
export const revokeSessionSchema = z.object({
   sessionToken: z.string().min(1, "Session token is required"),
})

/**
 * Validated input type for revoking a single device session.
 */
export type RevokeSessionInput = z.infer<typeof revokeSessionSchema>
