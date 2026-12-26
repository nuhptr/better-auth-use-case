import { passkeyClient } from "@better-auth/passkey/client"
import { magicLinkClient, organizationClient, twoFactorClient } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"
import { ENV } from "varlock/env"

/**
 * Browser-side Better Auth client configured with Two-Factor, Magic Link,
 * Passkey, and Organization client plugins aligned with the server engine.
 * Resolves the active browser origin at runtime so local, preview, and
 * production deployments never mismatch CSP `connect-src 'self'`.
 */
export const betterAuthClient = createAuthClient({
   baseURL: typeof window !== "undefined" ? window.location.origin : ENV.APP_URL,
   plugins: [twoFactorClient(), magicLinkClient(), passkeyClient(), organizationClient()],
})
