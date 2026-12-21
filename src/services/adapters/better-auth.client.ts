"use client"

import { passkeyClient } from "@better-auth/passkey/client"
import { magicLinkClient, organizationClient, twoFactorClient } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"
import { ENV } from "varlock/env"

/**
 * Browser-side Better Auth client configured with Two-Factor, Magic Link,
 * Passkey, and Organization client plugins aligned with the server engine.
 */
export const betterAuthClient = createAuthClient({
   baseURL: ENV.NEXT_PUBLIC_APP_URL,
   plugins: [twoFactorClient(), magicLinkClient(), passkeyClient(), organizationClient()],
})
