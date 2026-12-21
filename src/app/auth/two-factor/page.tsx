import type { Metadata } from "next"
import Link from "next/link"
import { sanitizeCallbackUrl } from "@models/routes.model"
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
 * Props accepted by the TwoFactorChallengePage route.
 */
export interface TwoFactorChallengePageProperties {
   readonly searchParams: Promise<Record<string, string | string[] | undefined>>
}

/**
 * Thin App Router page presenting the minimalist two-factor authentication
 * verification flow inside AuthCardLayout while preserving a sanitized
 * post-verification callback destination.
 */
export default async function TwoFactorChallengePage({
   searchParams,
}: TwoFactorChallengePageProperties) {
   const resolvedSearchParameters = await searchParams
   const rawCallbackValue = resolvedSearchParameters.callbackUrl
   const rawCallbackUrl = Array.isArray(rawCallbackValue) ? rawCallbackValue[0] : rawCallbackValue
   const safeCallbackUrl = sanitizeCallbackUrl(rawCallbackUrl)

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
         <TwoFactorChallengeSection callbackUrl={safeCallbackUrl} />
      </AuthCardLayout>
   )
}
