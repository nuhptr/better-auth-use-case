import { createServerFn } from "@tanstack/react-start"
import type { AuthSessionSnapshot } from "@models/auth"
import { getOptionalSession } from "@services/guards/session"

/**
 * Root route loader resolving the optional authenticated session snapshot for
 * the current request without forcing a redirect for public visitors.
 */
export const getRootSessionLoader = createServerFn({ method: "GET" }).handler(
   async (): Promise<AuthSessionSnapshot | null> => {
      return getOptionalSession()
   }
)
