import { createFileRoute, Link } from "@tanstack/react-router"
import { buildPageHeadMetadata } from "@models/seo"
import { AuthCardLayout } from "@views/layouts/auth-card-layout"
import { ForgotPasswordSection } from "@views/sections/forgot-password-section"

/**
 * Password recovery request route rendering `ForgotPasswordSection` inside
 * `AuthCardLayout`.
 */
export const Route = createFileRoute("/auth/forgot-password")({
   head: () =>
      buildPageHeadMetadata({
         title: "Forgot Password",
         description: "Request a secure password reset link sent to your email address.",
         pathname: "/auth/forgot-password",
         indexable: false,
      }),
   component: ForgotPasswordRouteComponent,
})

/**
 * Renders the forgot-password form card and return link.
 */
function ForgotPasswordRouteComponent() {
   return (
      <AuthCardLayout
         title="Forgot password"
         description="Enter the email associated with your account and we will send a password reset link."
         footer={
            <p>
               Remembered your password?{" "}
               <Link
                  to="/auth/sign-in"
                  className="rounded-sm font-medium text-ink-primary underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
               >
                  Back to sign in
               </Link>
            </p>
         }
      >
         <ForgotPasswordSection />
      </AuthCardLayout>
   )
}
