import type { Metadata } from "next"
import Link from "next/link"
import { AuthCardLayout } from "@views/layouts/auth-card-layout"
import { TwoFactorChallengeSection } from "@views/sections/two-factor-challenge-section"

/**
 * Metadata for the two-factor authentication verification challenge route.
 */
export const metadata: Metadata = {
   title: "Two-Factor Verification | Better Auth Use Case",
   description: "Verify your identity with an authenticator app code or backup recovery code.",
}

/**
 * Thin App Router page presenting the minimalist two-factor authentication
 * verification flow inside AuthCardLayout.
 */
export default function TwoFactorChallengePage() {
   return (
      <AuthCardLayout
         title="Two-factor verification"
         description="Enter the verification code from your authenticator app or use a backup recovery code."
         footer={
            <p>
               Need to switch accounts?{" "}
               <Link
                  href="/auth/sign-in"
                  className="rounded-sm font-medium text-ink-primary underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
               >
                  Return to sign in
               </Link>
            </p>
         }
      >
         <TwoFactorChallengeSection />
      </AuthCardLayout>
   )
}
