import { createFileRoute, Link } from "@tanstack/react-router"
import { buildPageHeadMetadata } from "@models/seo"
import { AuthCardLayout } from "@views/layouts/auth-card-layout"
import { ResetPasswordSection } from "@views/sections/reset-password-section"

/**
 * Validated search parameters accepted by `/auth/reset-password`.
 */
interface ResetPasswordRouteSearch {
   readonly token?: string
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
 * Password reset completion route forwarding the `token` search parameter to
 * `ResetPasswordSection` inside `AuthCardLayout`.
 */
export const Route = createFileRoute("/auth/reset-password")({
   validateSearch: (rawSearch: Record<string, unknown>): ResetPasswordRouteSearch => ({
      token: extractTrimmedSearchValue(rawSearch.token),
   }),
   head: () =>
      buildPageHeadMetadata({
         title: "Reset Password",
         description: "Choose a new password using your secure one-time reset token.",
         pathname: "/auth/reset-password",
         indexable: false,
      }),
   component: ResetPasswordRouteComponent,
})

/**
 * Renders the password reset card view with the validated reset token.
 */
function ResetPasswordRouteComponent() {
   const searchParameters = Route.useSearch()

   return (
      <AuthCardLayout
         title="Reset password"
         description="Choose a strong new password to regain access to your account."
         footer={
            <p>
               Back to{" "}
               <Link
                  to="/auth/sign-in"
                  className="rounded-sm font-medium text-ink-primary underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
               >
                  Sign in
               </Link>
            </p>
         }
      >
         <ResetPasswordSection resetToken={searchParameters.token} />
      </AuthCardLayout>
   )
}
