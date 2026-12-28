import { Link, useLocation } from "@tanstack/react-router"
import { HeaderAccountControl } from "@views/components/navigation/header-account-control"
import {
   isNavigationItemActive,
   SIDEBAR_NAVIGATION_GROUPS,
} from "@views/components/navigation/sidebar-navigation.config"

/**
 * Grouped left sidebar navigation styled after clean SaaS split-pane settings:
 * cool-gray surface, subtle section headings, elevated white active pill, and
 * cobalt blue active icons.
 */
export function SidebarNavigation() {
   const currentPathname = useLocation({ select: (location) => location.pathname })

   return (
      <>
         <aside
            aria-label="Workspace navigation"
            className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-r border-hairline bg-sidebar md:flex"
         >
            <div className="space-y-6 px-3.5 py-6">
               <div className="px-2.5">
                  <Link
                     to="/"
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
                                 <li key={navigationItem.to}>
                                    <Link
                                       to={navigationItem.to}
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

         <header className="sticky top-0 z-30 border-b border-hairline bg-sidebar/95 backdrop-blur-xs md:hidden">
            <div className="flex items-center justify-between gap-3 px-4 py-2.5">
               <Link
                  to="/"
                  className="text-sm font-semibold tracking-tight text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
               >
                  Better Auth
               </Link>
               <HeaderAccountControl enableUrlAuthModal={false} />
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
                        key={navigationItem.to}
                        to={navigationItem.to}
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
