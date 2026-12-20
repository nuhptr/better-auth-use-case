import { getSessionCookie } from "better-auth/cookies"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import {
   DEFAULT_SIGN_IN_REDIRECT,
   SIGN_IN_PATH,
   isAuthRoutePath,
   isProtectedPath,
} from "@models/routes.model"

/**
 * Next.js 16 network boundary proxy performing optimistic session cookie checks.
 * Redirects unauthenticated visitors away from protected route prefixes with a
 * preserved `callbackUrl`, and redirects authenticated visitors away from
 * sign-in and sign-up entry routes to the dashboard.
 */
export function proxy(httpRequest: NextRequest): NextResponse {
   const pathname = httpRequest.nextUrl.pathname

   if (pathname.startsWith("/api/auth")) {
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

   if (isAuthRoutePath(pathname) && hasSessionCookie) {
      const dashboardRedirectUrl = new URL(DEFAULT_SIGN_IN_REDIRECT, httpRequest.url)

      return NextResponse.redirect(dashboardRedirectUrl)
   }

   return NextResponse.next()
}

/**
 * Matcher configuration excluding Better Auth API routes, Next.js static
 * bundles, and public image assets.
 */
export const config = {
   matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico).*)"],
}
