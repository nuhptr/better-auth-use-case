import { createServerFn } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"
import type { PermissionCode } from "@models/permission"
import type { DeviceSessionItem } from "@models/session"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { prismaPermissionService } from "@services/adapters/permission"
import { requireAuthenticatedSession } from "@services/guards/session"
import { mapSessionToDeviceItem } from "@viewmodels/mappers/user-agent"

/**
 * Serialized loader payload for the protected active device sessions route.
 * Never includes plaintext session bearer tokens.
 */
export interface SessionsLoaderData {
   readonly sessions: readonly DeviceSessionItem[]
   readonly grantedPermissions: readonly PermissionCode[]
}

/**
 * Server-side route loader fetching the authenticated user's active device
 * sessions from Better Auth and mapping them to non-secret presentation items
 * alongside the user's effective PBAC permissions.
 */
export const getSessionsLoader = createServerFn({ method: "GET" }).handler(
   async (): Promise<SessionsLoaderData> => {
      const sessionSnapshot = await requireAuthenticatedSession()
      const requestHeaders = getRequestHeaders()

      const [rawSessions, grantedPermissionSet] = await Promise.all([
         betterAuthInstance.api.listSessions({
            headers: requestHeaders,
         }),
         prismaPermissionService.getUserPermissions(sessionSnapshot.user.id),
      ])

      const sessionList = Array.isArray(rawSessions) ? rawSessions : []
      const deviceSessions = sessionList
         .map((rawSession) => mapSessionToDeviceItem(rawSession, sessionSnapshot.session.sessionId))
         .sort((firstSession, secondSession) => {
            if (firstSession.isCurrentSession !== secondSession.isCurrentSession) {
               return firstSession.isCurrentSession ? -1 : 1
            }

            return secondSession.createdAt.localeCompare(firstSession.createdAt)
         })

      return {
         sessions: deviceSessions,
         grantedPermissions: Array.from(grantedPermissionSet),
      }
   }
)
