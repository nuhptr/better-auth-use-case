import type { AuthSessionSnapshot } from "@models/auth.model"

/**
 * Narrow read-only port for resolving the current authenticated session from
 * incoming request headers. Keeps Server Components and ViewModels decoupled
 * from Better Auth's concrete SDK.
 */
export interface AuthSessionReader {
   /**
    * Resolves the active session snapshot for the given request headers, or
    * returns null when the caller is unauthenticated.
    */
   getCurrentSession(requestHeaders: Headers): Promise<AuthSessionSnapshot | null>
}
