import type { Metadata } from "next"
import Link from "next/link"
import { AuthCardLayout } from "@views/layouts/auth-card-layout"
import { SignInSection } from "@views/sections/sign-in-section"

/**
 * Metadata for the email and password sign-in route.
 */
export const metadata: Metadata = {
   title: "Sign In | Better Auth Use Case",
   description: "Sign in to your Better Auth Use Case account with email and password.",
}

/**
 * Props accepted by the Next.js 16 SignInPage route component.
 */
export interface SignInPageProperties {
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
 * Thin App Router page wiring optional callbackUrl search params to the
 * minimalist AuthCardLayout and SignInSection.
 */
export default async function SignInPage({ searchParams }: SignInPageProperties) {
   const resolvedSearchParameters = await searchParams
   const callbackUrl = extractSingleQueryValue(resolvedSearchParameters.callbackUrl)

   return (
      <AuthCardLayout
         title="Sign in"
         description="Enter your email and password to access your workspace."
         footer={
            <p>
               Don&apos;t have an account?{" "}
               <Link
                  href="/auth/sign-up"
                  className="rounded-sm font-medium text-ink-primary underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
               >
                  Create an account
               </Link>
            </p>
         }
      >
         <SignInSection callbackUrl={callbackUrl} />
      </AuthCardLayout>
   )
}
