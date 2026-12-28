import { createMiddleware } from "@tanstack/react-start"
import { setResponseHeader } from "@tanstack/react-start/server"
import { isProtectedPath } from "@models/routes"
import { isBlockedAutomatedCrawler } from "@models/security"
import { NON_INDEXABLE_ROBOTS_DIRECTIVE } from "@models/seo"
import { authEdgeRateLimiter } from "@services/adapters/memory-rate-limiter"
import {
   buildContentSecurityPolicyHeader,
   generateCspNonce,
   STATIC_OWASP_SECURITY_HEADERS,
} from "@services/middleware/security-headers"

const AUTH_API_PREFIX = "/api/auth"
const AUTH_ROUTE_PREFIX = "/auth"
const AUTH_API_RATE_LIMIT_MAX_REQUESTS = 20
const AUTH_API_RATE_LIMIT_WINDOW_MILLISECONDS = 60_000

/**
 * Determines whether the incoming pathname targets an authentication endpoint
 * or private workspace route where search indexing and AI crawlers are blocked.
 */
function isCrawlerRestrictedPath(pathname: string): boolean {
   return (
      pathname.startsWith(AUTH_API_PREFIX) ||
      pathname === AUTH_ROUTE_PREFIX ||
      pathname.startsWith(`${AUTH_ROUTE_PREFIX}/`) ||
      isProtectedPath(pathname)
   )
}

/**
 * Extracts a normalized client IP address from forwarded proxy headers for
 * sliding-window rate limiting, falling back to `"unknown"` when absent.
 */
function extractClientIpAddress(httpRequest: Request): string {
   const forwardedHeader = httpRequest.headers.get("x-forwarded-for")

   if (forwardedHeader) {
      const firstForwardedIp = forwardedHeader.split(",")[0]?.trim()

      if (firstForwardedIp && firstForwardedIp.length > 0) {
         return firstForwardedIp
      }
   }

   const realIpHeader = httpRequest.headers.get("x-real-ip")?.trim()

   return realIpHeader && realIpHeader.length > 0 ? realIpHeader : "unknown"
}

/**
 * Global TanStack Start request middleware enforcing OWASP HTTP security
 * headers with per-request CSP nonces, `X-Robots-Tag` non-indexing headers and
 * AI crawler blocking on private/auth routes, and sliding-window rate limiting
 * on `POST /api/auth/*`.
 */
export const globalSecurityMiddleware = createMiddleware().server(async ({ next, request }) => {
   const cspNonce = generateCspNonce()

   for (const [headerName, headerValue] of STATIC_OWASP_SECURITY_HEADERS) {
      setResponseHeader(headerName, headerValue)
   }

   setResponseHeader("Content-Security-Policy", buildContentSecurityPolicyHeader(cspNonce))

   const requestUrl = new URL(request.url)
   const pathname = requestUrl.pathname
   const userAgentHeader = request.headers.get("user-agent")
   const isRestrictedPath = isCrawlerRestrictedPath(pathname)

   if (isRestrictedPath) {
      setResponseHeader("X-Robots-Tag", NON_INDEXABLE_ROBOTS_DIRECTIVE)
   }

   if (isRestrictedPath && isBlockedAutomatedCrawler(userAgentHeader)) {
      return new Response("Forbidden", {
         status: 403,
         headers: { "Content-Type": "text/plain; charset=utf-8" },
      })
   }

   if (pathname.startsWith(AUTH_API_PREFIX) && request.method === "POST") {
      const clientIpAddress = extractClientIpAddress(request)
      const rateLimitDecision = authEdgeRateLimiter.consume(
         `auth-post:${clientIpAddress}`,
         AUTH_API_RATE_LIMIT_MAX_REQUESTS,
         AUTH_API_RATE_LIMIT_WINDOW_MILLISECONDS
      )

      if (!rateLimitDecision.allowed) {
         return new Response(
            JSON.stringify({
               error: "Too many authentication requests. Please wait before trying again.",
            }),
            {
               status: 429,
               headers: {
                  "Content-Type": "application/json; charset=utf-8",
                  "Retry-After": String(rateLimitDecision.retryAfterSeconds),
               },
            }
         )
      }
   }

   return next({
      context: {
         cspNonce,
      },
   })
})
