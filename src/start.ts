import { createCsrfMiddleware, createStart } from "@tanstack/react-start"
import { globalSecurityMiddleware } from "@services/middleware/security"

/**
 * Same-origin CSRF protection middleware applied to all TanStack Start server
 * function RPC requests (`handlerType === "serverFn"`).
 */
const serverFunctionCsrfMiddleware = createCsrfMiddleware({
   filter: (requestContext) => requestContext.handlerType === "serverFn",
})

/**
 * Global TanStack Start runtime instance registering security headers, AI
 * crawler blocking, rate limiting, and CSRF protection for server functions.
 */
export const startInstance = createStart(() => ({
   requestMiddleware: [globalSecurityMiddleware, serverFunctionCsrfMiddleware],
}))
