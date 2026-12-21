import type { Metadata } from "next"
import { prismaPermissionService } from "@services/adapters/permission.adapter"
import { requireAuthenticatedSession } from "@services/guards/session.guard"
import { DashboardOverviewSection } from "@views/sections/dashboard-overview-section"

/**
 * Metadata for the protected dashboard overview route.
 */
export const metadata: Metadata = {
   title: "Dashboard | Better Auth Use Case",
   description:
      "Protected member workspace displaying active session details and PBAC permissions.",
}

/**
 * Thin App Router page resolving the authenticated session snapshot and granted
 * granular permissions before rendering DashboardOverviewSection.
 */
export default async function DashboardPage() {
   const sessionSnapshot = await requireAuthenticatedSession()
   const grantedPermissionSet = await prismaPermissionService.getUserPermissions(
      sessionSnapshot.user.id
   )

   return (
      <DashboardOverviewSection
         sessionSnapshot={sessionSnapshot}
         grantedPermissions={Array.from(grantedPermissionSet)}
      />
   )
}
