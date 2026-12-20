import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

/**
 * Next.js 16 network boundary proxy.
 * Preserves public access to Better Auth API endpoints and static assets while
 * providing a clean hook for optimistic session cookie checks in Slice 1.
 */
export function proxy(httpRequest: NextRequest): NextResponse {
   const pathname = httpRequest.nextUrl.pathname

   if (pathname.startsWith("/api/auth")) {
      return NextResponse.next()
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
