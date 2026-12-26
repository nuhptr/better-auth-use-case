import { z } from "zod"

/**
 * Presentation model representing a single active authentication session
 * enriched with parsed device, browser, and operating system metadata.
 * Intentionally omits the opaque session bearer token so secrets are never
 * serialized to Client Components or DOM inputs.
 */
export interface DeviceSessionItem {
   readonly sessionId: string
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
 * by its non-secret session record identifier.
 */
export const revokeSessionSchema = z.object({
   sessionId: z.string().min(1, "Session identifier is required"),
})

/**
 * Validated input type for revoking a single device session.
 */
export type RevokeSessionInput = z.infer<typeof revokeSessionSchema>
