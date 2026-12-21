"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import { extractFieldErrors, type AuthActionState } from "@models/auth-forms.model"
import { PERMISSION_CODES } from "@models/permission.model"
import { revokeSessionSchema } from "@models/session-management.model"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { prismaClient } from "@services/adapters/prisma.client"
import { evaluatePermission } from "@services/guards/permission.guard"
import { requireStrictAuthenticatedSession } from "@services/guards/session.guard"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error.mapper"

/**
 * Safely reads a string field from a submitted FormData payload.
 */
function readFormField(formData: FormData, fieldName: string): string {
   const rawValue = formData.get(fieldName)

   return typeof rawValue === "string" ? rawValue : ""
}

/**
 * Server Action ViewModel for revoking a single active device session by its
 * non-secret session identifier. Enforces a strict non-cached session,
 * `sessions:manage` via PBAC, verifies the target is not the caller's active
 * session, resolves the opaque Better Auth token server-side from Prisma, and
 * delegates revocation to Better Auth before revalidating `/settings/sessions`.
 */
export async function revokeSingleSessionAction(
   previousState: AuthActionState,
   formData: FormData
): Promise<AuthActionState> {
   void previousState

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

   const requestHeaders = await headers()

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

      revalidatePath("/settings/sessions")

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
}

/**
 * Server Action ViewModel for signing out all other active device sessions
 * while keeping the caller's current session intact. Enforces a strict
 * non-cached session and `sessions:manage` via PBAC before revalidating
 * `/settings/sessions`.
 */
export async function revokeOtherSessionsAction(
   previousState: AuthActionState,
   formData: FormData
): Promise<AuthActionState> {
   void previousState
   void formData

   await requireStrictAuthenticatedSession()
   const guardResult = await evaluatePermission(PERMISSION_CODES.SESSIONS_MANAGE)

   if (!guardResult.authorized) {
      return {
         status: "error",
         message: "You do not have permission to manage active device sessions.",
      }
   }

   const requestHeaders = await headers()

   try {
      await betterAuthInstance.api.revokeOtherSessions({
         headers: requestHeaders,
      })

      revalidatePath("/settings/sessions")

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
}
