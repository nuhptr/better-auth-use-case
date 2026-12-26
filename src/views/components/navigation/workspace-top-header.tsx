import { useLocation } from "@tanstack/react-router"
import { HeaderAccountControl } from "@views/components/navigation/header-account-control"

interface RouteHeaderDescriptor {
   readonly categoryLabel: string
   readonly pageTitle: string
}

/**
 * Resolves the active navigation category and menu title from the current URL
 * pathname for the sticky top workspace header bar.
 */
function resolveRouteHeader(pathname: string): RouteHeaderDescriptor {
   if (pathname === "/") {
      return { categoryLabel: "Workspace", pageTitle: "Overview" }
   }

   if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
      return { categoryLabel: "Workspace", pageTitle: "Dashboard" }
   }

   if (pathname === "/settings/sessions" || pathname.startsWith("/settings/sessions/")) {
      return { categoryLabel: "Account", pageTitle: "Sessions & Devices" }
   }

   if (pathname === "/settings" || pathname.startsWith("/settings/")) {
      return { categoryLabel: "Account", pageTitle: "Profile & Security" }
   }

   if (pathname === "/organizations" || pathname.startsWith("/organizations/")) {
      return { categoryLabel: "Collaboration", pageTitle: "Organizations" }
   }

   if (pathname === "/admin/access-control" || pathname.startsWith("/admin/access-control/")) {
      return { categoryLabel: "Administration", pageTitle: "Access Control" }
   }

   return { categoryLabel: "Workspace", pageTitle: "Better Auth" }
}

/**
 * Sticky desktop top header bar rendered above the main workspace canvas,
 * showing the active menu title on the left and the interactive account pop-up
 * menu on the right.
 */
export function WorkspaceTopHeader() {
   const currentPathname = useLocation({ select: (location) => location.pathname })
   const routeHeader = resolveRouteHeader(currentPathname)

   return (
      <header className="sticky top-0 z-20 hidden h-14 items-center justify-between border-b border-hairline bg-canvas/95 px-6 backdrop-blur-xs md:flex md:px-10">
         <div className="flex items-center gap-2 text-sm">
            <span className="font-mono text-[10px] font-medium tracking-widest text-ink-muted uppercase">
               {routeHeader.categoryLabel}
            </span>
            <span className="text-hairline-strong" aria-hidden="true">
               /
            </span>
            <span className="font-medium text-ink-primary">{routeHeader.pageTitle}</span>
         </div>

         <HeaderAccountControl />
      </header>
   )
}
