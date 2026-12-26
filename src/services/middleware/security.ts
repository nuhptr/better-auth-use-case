import { createMiddleware } from "@tanstack/react-start"
import { setResponseHeader } from "@tanstack/react-start/server"
import { isAuthRoutePath, isProtectedPath } from "@models/routes"
import { isBlockedAutomatedCrawler } from "@models/security"
import { authEdgeRateLimiter } from "@services/adapters/memory-rate-limiter"

const AUTH_API_PREFIX = "/api/auth"
const AUTH_API_RATE_LIMIT_MAX_REQUESTS = 20
const AUTH_API_RATE_LIMIT_WINDOW_MILLISECONDS = 60_000
const isDevelopmentMode = process.env.NODE_ENV !== "production"

const CONTENT_SECURITY_POLICY_DIRECTIVES: readonly string[] = [
   "default-src 'self'",
   isDevelopmentMode
      ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
      : "script-src 'self' 'unsafe-inline'",
   "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
   "font-src 'self' https://fonts.gstatic.com",
   "img-src 'self' data: https:",
   isDevelopmentMode ? "connect-src 'self' ws: wss:" : "connect-src 'self'",
   "frame-ancestors 'none'",
   "base-uri 'self'",
   "form-action 'self' https://github.com https://accounts.google.com",
]

const OWASP_SECURITY_HEADERS: ReadonlyArray<readonly [string, string]> = [
   ["X-Frame-Options", "DENY"],
   ["X-Content-Type-Options", "nosniff"],
   ["Referrer-Policy", "strict-origin-when-cross-origin"],
   ["Permissions-Policy", "camera=(), microphone=(), geolocation=(), browsing-topics=()"],
   ["Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload"],
   ["Content-Security-Policy", CONTENT_SECURITY_POLICY_DIRECTIVES.join("; ")],
]

/**
 * Determines whether the incoming pathname targets an authentication endpoint
 * or private workspace route where automated AI crawlers are blocked.
 */
function isCrawlerRestrictedPath(pathname: string): boolean {
   return (
      pathname.startsWith(AUTH_API_PREFIX) || isAuthRoutePath(pathname) || isProtectedPath(pathname)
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
 * headers, automated AI crawler blocking on private/auth routes, and
 * sliding-window rate limiting on `POST /api/auth/*` endpoints.
 */
export const globalSecurityMiddleware = createMiddleware().server(async ({ next, request }) => {
   for (const [headerName, headerValue] of OWASP_SECURITY_HEADERS) {
      setResponseHeader(headerName, headerValue)
   }

   const requestUrl = new URL(request.url)
   const pathname = requestUrl.pathname
   const userAgentHeader = request.headers.get("user-agent")

   if (isCrawlerRestrictedPath(pathname) && isBlockedAutomatedCrawler(userAgentHeader)) {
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

   return next()
})
