"use client"

import { usePathname } from "next/navigation"
import { TabsBar, type TabNavigationItem } from "@views/components/ui"

/**
 * Client-side navigation tab bar for the Account Settings layout that highlights
 * the active settings route between Profile & Security and Active Sessions.
 */
export function SettingsTabsNavigation() {
   const currentPathname = usePathname()

   const settingsTabItems: readonly TabNavigationItem[] = [
      {
         id: "profile-security",
         label: "Profile & Security",
         href: "/settings",
         isActive: currentPathname === "/settings",
      },
      {
         id: "active-sessions",
         label: "Active Sessions",
         href: "/settings/sessions",
         isActive: currentPathname.startsWith("/settings/sessions"),
      },
   ]

   return <TabsBar items={settingsTabItems} ariaLabel="Account settings sections" />
}
