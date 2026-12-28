import { createFileRoute } from "@tanstack/react-router"
import { buildPageHeadMetadata } from "@models/seo"
import { AuthCardLayout } from "@views/layouts/auth-card-layout"
import { AuthErrorSection } from "@views/sections/auth-error-section"

/**
 * Validated search parameters accepted by `/auth/error`.
 */
interface AuthErrorRouteSearch {
   readonly error?: string
   readonly code?: string
}

/**
 * Extracts a trimmed non-empty string query parameter value when present.
 */
function extractTrimmedSearchValue(rawValue: unknown): string | undefined {
   if (typeof rawValue !== "string") {
      return undefined
   }

   const trimmedValue = rawValue.trim()
   return trimmedValue.length > 0 ? trimmedValue : undefined
}

/**
 * Authentication error recovery route reading optional `error` or `code` query
 * parameters and rendering `AuthErrorSection` inside `AuthCardLayout`.
 */
export const Route = createFileRoute("/auth/error")({
   validateSearch: (rawSearch: Record<string, unknown>): AuthErrorRouteSearch => ({
      error: extractTrimmedSearchValue(rawSearch.error),
      code: extractTrimmedSearchValue(rawSearch.code),
   }),
   head: () =>
      buildPageHeadMetadata({
         title: "Authentication Error",
         description: "Review OAuth or authentication error details and recover your sign-in flow.",
         pathname: "/auth/error",
         indexable: false,
      }),
   component: AuthErrorRouteComponent,
})

/**
 * Renders the authentication error recovery card view.
 */
function AuthErrorRouteComponent() {
   const searchParameters = Route.useSearch()
   const errorCode = searchParameters.error ?? searchParameters.code

   return (
      <AuthCardLayout
         title="Authentication error"
         description="Something interrupted the authentication handshake. Review the guidance below to continue."
      >
         <AuthErrorSection errorCode={errorCode} />
      </AuthCardLayout>
   )
}
