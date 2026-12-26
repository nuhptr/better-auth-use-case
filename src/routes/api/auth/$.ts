import { createFileRoute } from "@tanstack/react-router"
import { betterAuthInstance } from "@services/adapters/better-auth"

/**
 * Catch-all TanStack Start server route delegating all `/api/auth/*` requests
 * (including `/api/auth/ok` health checks) to the Better Auth engine.
 */
export const Route = createFileRoute("/api/auth/$")({
   server: {
      handlers: {
         GET: async ({ request }) => betterAuthInstance.handler(request),
         POST: async ({ request }) => betterAuthInstance.handler(request),
      },
   },
})
