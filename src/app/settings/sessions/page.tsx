import type { Metadata } from "next"
import { headers } from "next/headers"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { prismaPermissionService } from "@services/adapters/permission.adapter"
import { requireAuthenticatedSession } from "@services/guards/session.guard"
import { mapSessionToDeviceItem } from "@viewmodels/mappers/user-agent.mapper"
import { SessionsManagementSection } from "@views/sections/sessions-management-section"

/**
 * Metadata for the protected active sessions and device management route.
 */
export const metadata: Metadata = {
   title: "Active Sessions | Better Auth Use Case",
   description:
      "Inspect signed-in browsers and devices, revoke individual remote sessions, or sign out all other active sessions.",
}

/**
 * Thin App Router Server Component loading the authenticated user's active
 * sessions via Better Auth and effective PBAC permissions before rendering
 * `SessionsManagementSection`.
 */
export default async function SettingsSessionsPage() {
   const sessionSnapshot = await requireAuthenticatedSession()
   const requestHeaders = await headers()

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

   return (
      <SessionsManagementSection
         sessions={deviceSessions}
         grantedPermissions={Array.from(grantedPermissionSet)}
      />
   )
}
