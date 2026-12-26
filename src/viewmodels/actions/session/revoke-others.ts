import { createServerFn } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"
import type { AuthActionState } from "@models/auth-forms"
import { PERMISSION_CODES } from "@models/permission"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { evaluatePermission } from "@services/guards/permission"
import { requireStrictAuthenticatedSession } from "@services/guards/session"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error"

/**
 * Server function ViewModel for signing out all other active device sessions
 * while keeping the caller's current session intact. Enforces a strict
 * non-cached session and `sessions:manage` via PBAC.
 */
export const revokeOtherSessionsAction = createServerFn({ method: "POST" })
   .validator((formData: FormData) => formData)
   .handler(async (): Promise<AuthActionState> => {
      await requireStrictAuthenticatedSession()
      const guardResult = await evaluatePermission(PERMISSION_CODES.SESSIONS_MANAGE)

      if (!guardResult.authorized) {
         return {
            status: "error",
            message: "You do not have permission to manage active device sessions.",
         }
      }

      const requestHeaders = getRequestHeaders()

      try {
         await betterAuthInstance.api.revokeOtherSessions({
            headers: requestHeaders,
         })

         return {
            status: "success",
            message: "All other active device sessions have been signed out.",
         }
      } catch (caughtError) {
         const mappedError = mapAuthErrorMessage(caughtError)

         return {
            status: "error",
            message: mappedError.message,
         }
      }
   })
