import { createServerFn } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"
import { extractFieldErrors, type AuthActionState } from "@models/auth-forms"
import { PERMISSION_CODES } from "@models/permission"
import { revokeSessionSchema } from "@models/session"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { prismaClient } from "@services/adapters/prisma.server"
import { evaluatePermission } from "@services/guards/permission"
import { requireStrictAuthenticatedSession } from "@services/guards/session"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error"
import { readFormField } from "@viewmodels/mappers/form-data"

/**
 * Server function ViewModel for revoking a single active device session by its
 * non-secret session identifier. Enforces a strict non-cached session,
 * `sessions:manage` via PBAC, verifies the target is not the caller's active
 * session, resolves the opaque Better Auth token server-side scoped to the
 * authenticated owner, and delegates revocation to Better Auth.
 */
export const revokeSingleSessionAction = createServerFn({ method: "POST" })
   .validator((formData: FormData) => formData)
   .handler(async ({ data: formData }): Promise<AuthActionState> => {
      await requireStrictAuthenticatedSession()
      const guardResult = await evaluatePermission(PERMISSION_CODES.SESSIONS_MANAGE)

      if (!guardResult.authorized) {
         return {
            status: "error",
            message: "You do not have permission to manage active device sessions.",
         }
      }

      const parsedInput = revokeSessionSchema.safeParse({
         sessionId: readFormField(formData, "sessionId").trim(),
      })

      if (!parsedInput.success) {
         return {
            status: "error",
            message: "Unable to identify which device session to revoke.",
            fieldErrors: extractFieldErrors(parsedInput.error),
         }
      }

      if (parsedInput.data.sessionId === guardResult.sessionSnapshot.session.sessionId) {
         return {
            status: "error",
            message: "Use Sign out to end your current session instead of revoking it here.",
         }
      }

      const requestHeaders = getRequestHeaders()

      try {
         const targetSessionRecord = await prismaClient.session.findFirst({
            where: {
               id: parsedInput.data.sessionId,
               userId: guardResult.sessionSnapshot.user.id,
            },
            select: {
               token: true,
            },
         })

         if (!targetSessionRecord) {
            return {
               status: "error",
               message: "That device session could not be found or has already expired.",
            }
         }

         await betterAuthInstance.api.revokeSession({
            body: {
               token: targetSessionRecord.token,
            },
            headers: requestHeaders,
         })

         return {
            status: "success",
            message: "The selected device session has been signed out.",
         }
      } catch (caughtError) {
         const mappedError = mapAuthErrorMessage(caughtError)

         return {
            status: "error",
            message: mappedError.message,
         }
      }
   })
