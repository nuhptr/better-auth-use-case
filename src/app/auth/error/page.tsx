import type { Metadata } from "next"
import { AuthCardLayout } from "@views/layouts/auth-card-layout"
import { AuthErrorSection } from "@views/sections/auth-error-section"

/**
 * Metadata for the authentication error recovery route.
 */
export const metadata: Metadata = {
   title: "Authentication Error | Better Auth Use Case",
   description: "Review OAuth or authentication error details and recover your sign-in flow.",
}

/**
 * Props accepted by the Next.js 16 AuthErrorPage route component.
 */
export interface AuthErrorPageProperties {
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
 * Thin App Router page reading optional `error` or `code` query parameters and
 * rendering the accessible AuthErrorSection inside AuthCardLayout.
 */
export default async function AuthErrorPage({ searchParams }: AuthErrorPageProperties) {
   const resolvedSearchParameters = await searchParams
   const errorCode =
      extractSingleQueryValue(resolvedSearchParameters.error) ??
      extractSingleQueryValue(resolvedSearchParameters.code)

   return (
      <AuthCardLayout
         title="Authentication error"
         description="Something interrupted the authentication handshake. Review the guidance below to continue."
      >
         <AuthErrorSection errorCode={errorCode} />
      </AuthCardLayout>
   )
}
