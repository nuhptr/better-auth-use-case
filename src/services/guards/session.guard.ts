import { headers } from "next/headers"
import { redirect } from "next/navigation"
import type { AuthSessionSnapshot } from "@models/auth.model"
import { SIGN_IN_PATH } from "@models/routes.model"
import { betterAuthSessionReader } from "@services/adapters/better-auth"
import type { AuthSessionReader } from "@services/ports/auth.port"

/**
 * Resolves the authoritative server-side session snapshot for the current
 * Next.js request, returning `null` when the visitor is unauthenticated.
 */
export async function getOptionalSession(
   sessionReader: AuthSessionReader = betterAuthSessionReader
): Promise<AuthSessionSnapshot | null> {
   const requestHeaders = await headers()

   return sessionReader.getCurrentSession(requestHeaders)
}

/**
 * Authoritative server-side guard for protected Server Components and layouts.
 * Verifies the active session against the backing store and redirects
 * unauthenticated requests to the sign-in screen.
 */
export async function requireAuthenticatedSession(
   sessionReader: AuthSessionReader = betterAuthSessionReader
): Promise<AuthSessionSnapshot> {
   const sessionSnapshot = await getOptionalSession(sessionReader)

   if (!sessionSnapshot) {
      redirect(SIGN_IN_PATH)
   }

   return sessionSnapshot
}
