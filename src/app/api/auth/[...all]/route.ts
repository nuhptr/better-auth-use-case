import { toNextJsHandler } from "better-auth/next-js"
import { betterAuthInstance } from "@services/adapters/better-auth"

/**
 * Catch-all Next.js 16 App Router handler delegating all /api/auth/* requests
 * (including /api/auth/ok health checks) to the Better Auth engine.
 */
export const { GET, POST } = toNextJsHandler(betterAuthInstance)
