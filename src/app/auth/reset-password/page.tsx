import type { Metadata } from "next"
import Link from "next/link"
import { AuthCardLayout } from "@views/layouts/auth-card-layout"
import { ResetPasswordSection } from "@views/sections/reset-password-section"

/**
 * Metadata for the password reset completion route.
 */
export const metadata: Metadata = {
   title: "Reset Password | Better Auth Use Case",
   description: "Choose a new password using your secure one-time reset token.",
}

/**
 * Props accepted by the Next.js 16 ResetPasswordPage route component.
 */
export interface ResetPasswordPageProperties {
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
 * Thin App Router page forwarding the reset token query parameter to
 * ResetPasswordSection inside AuthCardLayout.
 */
export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProperties) {
   const resolvedSearchParameters = await searchParams
   const resetToken = extractSingleQueryValue(resolvedSearchParameters.token)

   return (
      <AuthCardLayout
         title="Reset password"
         description="Choose a strong new password to regain access to your account."
         footer={
            <p>
               Back to{" "}
               <Link
                  href="/auth/sign-in"
                  className="rounded-sm font-medium text-ink-primary underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
               >
                  Sign in
               </Link>
            </p>
         }
      >
         <ResetPasswordSection resetToken={resetToken} />
      </AuthCardLayout>
   )
}
