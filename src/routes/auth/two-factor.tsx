import { createFileRoute, Link } from "@tanstack/react-router"
import { sanitizeCallbackUrl } from "@models/routes"
import { buildPageHeadMetadata } from "@models/seo"
import { AuthCardLayout } from "@views/layouts/auth-card-layout"
import { TwoFactorChallengeSection } from "@views/sections/two-factor-challenge-section"

/**
 * Validated search parameters accepted by `/auth/two-factor`.
 */
interface TwoFactorRouteSearch {
   readonly callbackUrl?: string
}

/**
 * Two-factor authentication verification route presenting the TOTP and backup
 * recovery challenge inside `AuthCardLayout` with a sanitized `callbackUrl`.
 */
export const Route = createFileRoute("/auth/two-factor")({
   validateSearch: (rawSearch: Record<string, unknown>): TwoFactorRouteSearch => ({
      callbackUrl:
         typeof rawSearch.callbackUrl === "string"
            ? sanitizeCallbackUrl(rawSearch.callbackUrl)
            : undefined,
   }),
   head: () =>
      buildPageHeadMetadata({
         title: "Two-Factor Verification",
         description:
            "Verify your identity with an authenticator app code or backup recovery code.",
         pathname: "/auth/two-factor",
         indexable: false,
      }),
   component: TwoFactorRouteComponent,
})

/**
 * Renders the two-factor authentication verification card view.
 */
function TwoFactorRouteComponent() {
   const searchParameters = Route.useSearch()

   return (
      <AuthCardLayout
         title="Two-factor verification"
         description="Enter the verification code from your authenticator app or use a backup recovery code."
         footer={
            <p>
               Need to switch accounts?{" "}
               <Link
                  to="/auth/sign-in"
                  className="rounded-sm font-medium text-ink-primary underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
               >
                  Return to sign in
               </Link>
            </p>
         }
      >
         <TwoFactorChallengeSection
            callbackUrl={sanitizeCallbackUrl(searchParameters.callbackUrl)}
         />
      </AuthCardLayout>
   )
}
