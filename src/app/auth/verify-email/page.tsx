import type { Metadata } from "next"
import Link from "next/link"
import { AuthCardLayout } from "@views/layouts/auth-card-layout"
import { VerifyEmailSection } from "@views/sections/verify-email-section"

/**
 * Metadata for the email verification route.
 */
export const metadata: Metadata = {
   title: "Verify Email | Better Auth Use Case",
   description: "Verify your email address or request a fresh verification link.",
}

/**
 * Props accepted by the Next.js 16 VerifyEmailPage route component.
 */
export interface VerifyEmailPageProperties {
   readonly searchParams: Promise<Record<string, string | string[] | undefined>>
}

/**
 * Resolves a single string value from a Next.js query parameter entry.
 */
function extractSingleQueryValue(
   queryParameterValue: string | string[] | undefined
): string | undefined {
   if (typeof queryParameterValue === "string") {
      const trimmedValue = queryParameterValue.trim()
      return trimmedValue.length > 0 ? trimmedValue : undefined
   }

   if (Array.isArray(queryParameterValue) && queryParameterValue.length > 0) {
      const firstTrimmedValue = queryParameterValue[0]?.trim()
      return firstTrimmedValue && firstTrimmedValue.length > 0 ? firstTrimmedValue : undefined
   }

   return undefined
}

/**
 * Thin App Router page forwarding token and email search parameters to
 * VerifyEmailSection inside AuthCardLayout.
 */
export default async function VerifyEmailPage({ searchParams }: VerifyEmailPageProperties) {
   const resolvedSearchParameters = await searchParams
   const verificationToken = extractSingleQueryValue(resolvedSearchParameters.token)
   const initialEmail = extractSingleQueryValue(resolvedSearchParameters.email)

   return (
      <AuthCardLayout
         title="Verify your email"
         description="Confirm your email address to activate sign-in, or request a fresh verification link."
         footer={
            <p>
               Ready to continue?{" "}
               <Link
                  href="/auth/sign-in"
                  className="rounded-sm font-medium text-ink-primary underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
               >
                  Back to sign in
               </Link>
            </p>
         }
      >
         <VerifyEmailSection verificationToken={verificationToken} initialEmail={initialEmail} />
      </AuthCardLayout>
   )
}
