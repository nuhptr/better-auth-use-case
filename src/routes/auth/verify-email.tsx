import { createFileRoute, Link } from "@tanstack/react-router"
import { buildPageHeadMetadata } from "@models/seo"
import { AuthCardLayout } from "@views/layouts/auth-card-layout"
import { VerifyEmailSection } from "@views/sections/verify-email-section"

/**
 * Validated search parameters accepted by `/auth/verify-email`.
 */
interface VerifyEmailRouteSearch {
   readonly token?: string
   readonly email?: string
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
 * Email verification route forwarding `token` and `email` search parameters to
 * `VerifyEmailSection` inside `AuthCardLayout`.
 */
export const Route = createFileRoute("/auth/verify-email")({
   validateSearch: (rawSearch: Record<string, unknown>): VerifyEmailRouteSearch => ({
      token: extractTrimmedSearchValue(rawSearch.token),
      email: extractTrimmedSearchValue(rawSearch.email),
   }),
   head: () =>
      buildPageHeadMetadata({
         title: "Verify Email",
         description: "Verify your email address or request a fresh verification link.",
         pathname: "/auth/verify-email",
         indexable: false,
      }),
   component: VerifyEmailRouteComponent,
})

/**
 * Renders the email verification card view with validated query parameters.
 */
function VerifyEmailRouteComponent() {
   const searchParameters = Route.useSearch()

   return (
      <AuthCardLayout
         title="Verify your email"
         description="Confirm your email address to activate sign-in, or request a fresh verification link."
         footer={
            <p>
               Ready to continue?{" "}
               <Link
                  to="/auth/sign-in"
                  className="rounded-sm font-medium text-ink-primary underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
               >
                  Back to sign in
               </Link>
            </p>
         }
      >
         <VerifyEmailSection
            verificationToken={searchParameters.token}
            initialEmail={searchParameters.email}
         />
      </AuthCardLayout>
   )
}
