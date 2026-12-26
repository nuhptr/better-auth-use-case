import { redirect } from "@tanstack/react-router"
import { getRequestHeaders } from "@tanstack/react-start/server"
import type { AuthSessionSnapshot } from "@models/auth"
import { SIGN_IN_PATH } from "@models/routes"
import { betterAuthSessionReader } from "@services/adapters/better-auth"
import type { AuthSessionReader, SessionReadOptions } from "@services/ports/auth"

/**
 * Resolves the authoritative server-side session snapshot for the current
 * TanStack Start request, returning `null` when the visitor is unauthenticated.
 */
export async function getOptionalSession(
   sessionReader: AuthSessionReader = betterAuthSessionReader,
   readOptions?: SessionReadOptions
): Promise<AuthSessionSnapshot | null> {
   const requestHeaders = getRequestHeaders()

   return sessionReader.getCurrentSession(requestHeaders, readOptions)
}

/**
 * Authoritative server-side guard for protected routes and loaders.
 * Verifies the active session against the backing store and redirects
 * unauthenticated requests to the sign-in screen.
 */
export async function requireAuthenticatedSession(
   sessionReader: AuthSessionReader = betterAuthSessionReader
): Promise<AuthSessionSnapshot> {
   const sessionSnapshot = await getOptionalSession(sessionReader)

   if (!sessionSnapshot) {
      throw redirect({ to: SIGN_IN_PATH })
   }

   return sessionSnapshot
}

/**
 * Strict server-side guard for security-sensitive mutations (password changes,
 * session revocations, role assignments, account unlinking). Bypasses the
 * Better Auth cookie cache so recently revoked sessions are rejected immediately.
 */
export async function requireStrictAuthenticatedSession(
   sessionReader: AuthSessionReader = betterAuthSessionReader
): Promise<AuthSessionSnapshot> {
   const sessionSnapshot = await getOptionalSession(sessionReader, {
      disableCookieCache: true,
   })

   if (!sessionSnapshot) {
      throw redirect({ to: SIGN_IN_PATH })
   }

   return sessionSnapshot
}
