/**
 * Public routes that remain accessible regardless of authentication status.
 */
export const PUBLIC_ROUTES = [
   "/",
   "/auth/verify-email",
   "/auth/forgot-password",
   "/auth/reset-password",
] as const

/**
 * Authentication entry routes that redirect already-authenticated users to the
 * default signed-in destination.
 */
export const AUTH_ROUTES = ["/auth/sign-in", "/auth/sign-up"] as const

/**
 * Application route prefixes that require an authenticated session.
 */
export const PROTECTED_ROUTE_PREFIXES = [
   "/dashboard",
   "/settings",
   "/organizations",
   "/admin",
] as const

/**
 * Default destination after a successful sign-in or email verification.
 */
export const DEFAULT_SIGN_IN_REDIRECT = "/dashboard"

/**
 * Canonical path for the credential sign-in screen.
 */
export const SIGN_IN_PATH = "/auth/sign-in"

/**
 * Canonical path for the second-factor verification challenge screen.
 */
export const TWO_FACTOR_PATH = "/auth/two-factor"

/**
 * Checks whether a pathname matches a prefix boundary exactly or as a nested
 * child segment.
 */
function matchesPathPrefix(pathname: string, routePrefix: string): boolean {
   return pathname === routePrefix || pathname.startsWith(`${routePrefix}/`)
}

/**
 * Determines whether the provided pathname falls within a protected route
 * prefix requiring an active session.
 */
export function isProtectedPath(pathname: string): boolean {
   return PROTECTED_ROUTE_PREFIXES.some((protectedPrefix) =>
      matchesPathPrefix(pathname, protectedPrefix)
   )
}

/**
 * Determines whether the provided pathname is an authentication entry route
 * (such as sign-in or sign-up) that authenticated users should bypass.
 */
export function isAuthRoutePath(pathname: string): boolean {
   return AUTH_ROUTES.some((authRoute) => matchesPathPrefix(pathname, authRoute))
}

/**
 * Validates and normalizes a post-authentication callback URL to prevent open
 * redirects and redirect loops back into auth entry screens.
 */
export function sanitizeCallbackUrl(rawCallbackUrl: string | null | undefined): string {
   if (!rawCallbackUrl) {
      return DEFAULT_SIGN_IN_REDIRECT
   }

   const trimmedCallbackUrl = rawCallbackUrl.trim()

   if (
      !trimmedCallbackUrl.startsWith("/") ||
      trimmedCallbackUrl.startsWith("//") ||
      trimmedCallbackUrl.includes("\\")
   ) {
      return DEFAULT_SIGN_IN_REDIRECT
   }

   try {
      const parsedUrl = new URL(trimmedCallbackUrl, "http://localhost")

      if (parsedUrl.origin !== "http://localhost") {
         return DEFAULT_SIGN_IN_REDIRECT
      }

      if (isAuthRoutePath(parsedUrl.pathname)) {
         return DEFAULT_SIGN_IN_REDIRECT
      }

      return `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`
   } catch {
      return DEFAULT_SIGN_IN_REDIRECT
   }
}
