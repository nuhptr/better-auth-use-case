import { getSessionCookie } from "better-auth/cookies"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { SIGN_IN_PATH, isProtectedPath } from "@models/routes.model"
import { isBlockedAutomatedCrawler } from "@models/security.model"
import { authEdgeRateLimiter } from "@services/adapters/memory-rate-limiter.adapter"

const AUTH_API_PREFIX = "/api/auth"
const AUTH_API_RATE_LIMIT_MAX_REQUESTS = 20
const AUTH_API_RATE_LIMIT_WINDOW_MILLISECONDS = 60_000

/**
 * Determines whether the incoming request targets an authentication API or
 * protected application route prefix where automated AI crawlers are blocked.
 */
function isCrawlerRestrictedPath(pathname: string): boolean {
   return pathname.startsWith(AUTH_API_PREFIX) || isProtectedPath(pathname)
}

/**
 * Extracts a normalized client IP address from forwarded proxy headers for
 * per-client rate limiting, falling back to `"unknown"` when absent.
 */
function extractClientIpAddress(httpRequest: NextRequest): string {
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
 * Next.js 16 network boundary proxy enforcing automated AI crawler blocking,
 * sliding-window rate limiting on `POST /api/auth/*` endpoints, and optimistic
 * unauthenticated redirects away from protected route prefixes with a preserved
 * `callbackUrl`. Auth entry routes are intentionally never optimistically
 * redirected so stale or revoked cookies cannot trigger redirect loops.
 */
export function proxy(httpRequest: NextRequest): NextResponse {
   const pathname = httpRequest.nextUrl.pathname
   const userAgentHeader = httpRequest.headers.get("user-agent")

   if (isCrawlerRestrictedPath(pathname) && isBlockedAutomatedCrawler(userAgentHeader)) {
      return new NextResponse("Forbidden", {
         status: 403,
         headers: {
            "Content-Type": "text/plain; charset=utf-8",
         },
      })
   }

   if (pathname.startsWith(AUTH_API_PREFIX)) {
      if (httpRequest.method === "POST") {
         const clientIpAddress = extractClientIpAddress(httpRequest)
         const rateLimitBucketKey = `auth-post:${clientIpAddress}`
         const rateLimitDecision = authEdgeRateLimiter.consume(
            rateLimitBucketKey,
            AUTH_API_RATE_LIMIT_MAX_REQUESTS,
            AUTH_API_RATE_LIMIT_WINDOW_MILLISECONDS
         )

         if (!rateLimitDecision.allowed) {
            return NextResponse.json(
               {
                  error: "Too many authentication requests. Please wait before trying again.",
               },
               {
                  status: 429,
                  headers: {
                     "Retry-After": String(rateLimitDecision.retryAfterSeconds),
                  },
               }
            )
         }
      }

      return NextResponse.next()
   }

   const sessionCookie = getSessionCookie(httpRequest)
   const hasSessionCookie = Boolean(sessionCookie)

   if (isProtectedPath(pathname) && !hasSessionCookie) {
      const signInRedirectUrl = new URL(SIGN_IN_PATH, httpRequest.url)
      const requestedDestination = `${pathname}${httpRequest.nextUrl.search}`
      signInRedirectUrl.searchParams.set("callbackUrl", requestedDestination)

      return NextResponse.redirect(signInRedirectUrl)
   }

   return NextResponse.next()
}

/**
 * Matcher configuration covering application pages and Better Auth API routes
 * while excluding Next.js static bundles and favicon assets.
 */
export const config = {
   matcher: ["/((?!_next/static|_next/image|favicon.ico).*)", "/api/auth/:path*"],
}
