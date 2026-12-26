import {
   Building2,
   Compass,
   Laptop,
   LayoutGrid,
   ShieldCheck,
   UserRound,
   type LucideIcon,
} from "lucide-react"

/**
 * Descriptor for a single primary workspace navigation link.
 */
export interface SidebarNavigationItem {
   readonly to: string
   readonly label: string
   readonly icon: LucideIcon
   readonly matchExact?: boolean
}

/**
 * Logical grouping of sidebar navigation links displayed under a category header.
 */
export interface SidebarNavigationGroup {
   readonly groupLabel: string
   readonly items: readonly SidebarNavigationItem[]
}

/**
 * Grouped workspace navigation taxonomy rendered by desktop and mobile bars.
 */
export const SIDEBAR_NAVIGATION_GROUPS: readonly SidebarNavigationGroup[] = [
   {
      groupLabel: "Workspace",
      items: [
         { to: "/", label: "Overview", icon: Compass, matchExact: true },
         { to: "/dashboard", label: "Dashboard", icon: LayoutGrid },
      ],
   },
   {
      groupLabel: "Account",
      items: [
         { to: "/settings", label: "Profile & Security", icon: UserRound, matchExact: true },
         { to: "/settings/sessions", label: "Sessions & Devices", icon: Laptop },
      ],
   },
   {
      groupLabel: "Collaboration",
      items: [{ to: "/organizations", label: "Organizations", icon: Building2 }],
   },
   {
      groupLabel: "Administration",
      items: [{ to: "/admin/access-control", label: "Access Control", icon: ShieldCheck }],
   },
]

/**
 * Determines whether a sidebar navigation link matches the current route pathname.
 */
export function isNavigationItemActive(pathname: string, item: SidebarNavigationItem): boolean {
   if (item.matchExact) {
      return pathname === item.to
   }

   return pathname === item.to || pathname.startsWith(`${item.to}/`)
}
