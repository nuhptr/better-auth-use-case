import type { ReactNode } from "react"
import { requireAuthenticatedSession } from "@services/guards/session.guard"
import { AppShellLayout } from "@views/layouts/app-shell-layout"

/**
 * Props accepted by the protected DashboardLayout route segment.
 */
export interface DashboardLayoutProperties {
   readonly children: ReactNode
}

/**
 * Server-side route guard layout ensuring every dashboard route requires an
 * active Better Auth session before rendering inside AppShellLayout.
 */
export default async function DashboardLayout({ children }: DashboardLayoutProperties) {
   await requireAuthenticatedSession()

   return <AppShellLayout>{children}</AppShellLayout>
}
