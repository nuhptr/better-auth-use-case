"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
   Building2,
   Compass,
   Laptop,
   LayoutGrid,
   ShieldCheck,
   UserRound,
   type LucideIcon,
} from "lucide-react"
import { HeaderAccountControl } from "@views/components/navigation/header-account-control"

interface SidebarNavigationItem {
   readonly href: string
   readonly label: string
   readonly icon: LucideIcon
   readonly matchExact?: boolean
}

interface SidebarNavigationGroup {
   readonly groupLabel: string
   readonly items: readonly SidebarNavigationItem[]
}

const SIDEBAR_NAVIGATION_GROUPS: readonly SidebarNavigationGroup[] = [
   {
      groupLabel: "Workspace",
      items: [
         { href: "/", label: "Overview", icon: Compass, matchExact: true },
         { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
      ],
   },
   {
      groupLabel: "Account",
      items: [
         { href: "/settings", label: "Profile & Security", icon: UserRound, matchExact: true },
         { href: "/settings/sessions", label: "Sessions & Devices", icon: Laptop },
      ],
   },
   {
      groupLabel: "Collaboration",
      items: [{ href: "/organizations", label: "Organizations", icon: Building2 }],
   },
   {
      groupLabel: "Administration",
      items: [{ href: "/admin/access-control", label: "Access Control", icon: ShieldCheck }],
   },
]

/**
 * Determines whether a sidebar navigation link matches the current route.
 */
function isNavigationItemActive(pathname: string, item: SidebarNavigationItem): boolean {
   if (item.matchExact) {
      return pathname === item.href
   }

   return pathname === item.href || pathname.startsWith(`${item.href}/`)
}

/**
 * Grouped left sidebar navigation styled after clean SaaS split-pane settings:
 * cool-gray surface, subtle section headings, elevated white active pill, and
 * cobalt blue active icons.
 */
export function SidebarNavigation() {
   const currentPathname = usePathname()

   return (
      <>
         {/* Desktop split sidebar */}
         <aside
            aria-label="Workspace navigation"
            className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-r border-hairline bg-sidebar md:flex"
         >
            <div className="space-y-6 px-3.5 py-6">
               <div className="px-2.5">
                  <Link
                     href="/"
                     className="inline-flex items-center rounded-md text-sm font-semibold tracking-tight text-ink-primary transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                     Better Auth
                  </Link>
               </div>

               <nav aria-label="Primary navigation" className="space-y-5">
                  {SIDEBAR_NAVIGATION_GROUPS.map((navigationGroup) => (
                     <div key={navigationGroup.groupLabel} className="space-y-1">
                        <p className="px-2.5 pb-1 font-mono text-[10px] font-medium tracking-widest text-ink-muted uppercase">
                           {navigationGroup.groupLabel}
                        </p>

                        <ul className="space-y-0.5">
                           {navigationGroup.items.map((navigationItem) => {
                              const isActive = isNavigationItemActive(
                                 currentPathname,
                                 navigationItem
                              )
                              const ItemIcon = navigationItem.icon

                              return (
                                 <li key={navigationItem.href}>
                                    <Link
                                       href={navigationItem.href}
                                       aria-current={isActive ? "page" : undefined}
                                       className={[
                                          "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
                                          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                                          isActive
                                             ? "bg-surface-elevated font-medium text-ink-primary shadow-2xs ring-1 ring-hairline"
                                             : "text-ink-secondary hover:bg-surface-elevated/70 hover:text-ink-primary",
                                       ].join(" ")}
                                    >
                                       <ItemIcon
                                          className={[
                                             "size-4 shrink-0",
                                             isActive ? "text-accent" : "text-ink-muted",
                                          ].join(" ")}
                                          aria-hidden="true"
                                       />
                                       <span className="truncate">{navigationItem.label}</span>
                                    </Link>
                                 </li>
                              )
                           })}
                        </ul>
                     </div>
                  ))}
               </nav>
            </div>
         </aside>

         {/* Mobile compact top bar */}
         <header className="sticky top-0 z-30 border-b border-hairline bg-sidebar/95 backdrop-blur-xs md:hidden">
            <div className="flex items-center justify-between gap-3 px-4 py-2.5">
               <Link
                  href="/"
                  className="text-sm font-semibold tracking-tight text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
               >
                  Better Auth
               </Link>
               <HeaderAccountControl />
            </div>

            <nav
               aria-label="Mobile navigation"
               className="flex items-center gap-1 overflow-x-auto border-t border-hairline px-3 py-2"
            >
               {SIDEBAR_NAVIGATION_GROUPS.flatMap((group) => group.items).map((navigationItem) => {
                  const isActive = isNavigationItemActive(currentPathname, navigationItem)
                  const ItemIcon = navigationItem.icon

                  return (
                     <Link
                        key={navigationItem.href}
                        href={navigationItem.href}
                        aria-current={isActive ? "page" : undefined}
                        className={[
                           "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
                           isActive
                              ? "bg-surface-elevated text-ink-primary shadow-2xs ring-1 ring-hairline"
                              : "text-ink-secondary hover:text-ink-primary",
                        ].join(" ")}
                     >
                        <ItemIcon
                           className={[
                              "size-3.5 shrink-0",
                              isActive ? "text-accent" : "text-ink-muted",
                           ].join(" ")}
                           aria-hidden="true"
                        />
                        <span>{navigationItem.label}</span>
                     </Link>
                  )
               })}
            </nav>
         </header>
      </>
   )
}
