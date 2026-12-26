import { Link } from "@tanstack/react-router"
import { Building2, ChevronDown, Laptop, LayoutGrid, LogOut, UserRound } from "lucide-react"
import type { RefObject } from "react"

/**
 * Props accepted by the authenticated HeaderAccountMenu dropdown.
 */
export interface HeaderAccountMenuProperties {
   readonly displayName: string
   readonly email: string
   readonly profileInitials: string
   readonly isMenuOpen: boolean
   readonly isSigningOut: boolean
   readonly menuContainerReference: RefObject<HTMLDivElement | null>
   readonly onToggleMenu: () => void
   readonly onCloseMenu: () => void
   readonly onSignOut: () => void
}

/**
 * Authenticated workspace account pill and accessible dropdown menu offering
 * quick workspace links and sign-out trigger.
 */
export function HeaderAccountMenu({
   displayName,
   email,
   profileInitials,
   isMenuOpen,
   isSigningOut,
   menuContainerReference,
   onToggleMenu,
   onCloseMenu,
   onSignOut,
}: HeaderAccountMenuProperties) {
   return (
      <div ref={menuContainerReference} className="relative">
         <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={isMenuOpen}
            aria-label={`Account menu for ${displayName}`}
            onClick={onToggleMenu}
            className="inline-flex h-8 max-w-56 cursor-pointer items-center gap-2 rounded-full border border-hairline-strong bg-surface-elevated pr-2.5 pl-1 text-xs font-medium text-ink-primary shadow-2xs transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
         >
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-accent-foreground">
               {profileInitials}
            </span>
            <span className="truncate">{displayName}</span>
            <ChevronDown
               className={[
                  "size-3.5 shrink-0 text-ink-muted transition-transform",
                  isMenuOpen ? "rotate-180" : "",
               ].join(" ")}
               aria-hidden="true"
            />
         </button>

         {isMenuOpen ? (
            <div
               role="menu"
               aria-label="Account options"
               className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-hairline bg-surface-elevated shadow-lg"
            >
               <div className="border-b border-hairline bg-surface px-4 py-3">
                  <p className="truncate text-sm font-semibold text-ink-primary">{displayName}</p>
                  <p className="truncate text-xs text-ink-muted">{email}</p>
               </div>

               <div className="p-1.5">
                  <Link
                     to="/dashboard"
                     role="menuitem"
                     onClick={onCloseMenu}
                     className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-ink-secondary transition-colors hover:bg-surface hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                     <LayoutGrid className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
                     <span>Dashboard</span>
                  </Link>
                  <Link
                     to="/settings"
                     role="menuitem"
                     onClick={onCloseMenu}
                     className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-ink-secondary transition-colors hover:bg-surface hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                     <UserRound className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
                     <span>Profile &amp; Security</span>
                  </Link>
                  <Link
                     to="/settings/sessions"
                     role="menuitem"
                     onClick={onCloseMenu}
                     className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-ink-secondary transition-colors hover:bg-surface hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                     <Laptop className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
                     <span>Sessions &amp; Devices</span>
                  </Link>
                  <Link
                     to="/organizations"
                     role="menuitem"
                     onClick={onCloseMenu}
                     className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-ink-secondary transition-colors hover:bg-surface hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                     <Building2 className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
                     <span>Organizations</span>
                  </Link>
               </div>

               <div className="border-t border-hairline p-1.5">
                  <button
                     type="button"
                     role="menuitem"
                     disabled={isSigningOut}
                     onClick={onSignOut}
                     className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium text-danger-ink transition-colors hover:bg-danger-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:opacity-50"
                  >
                     <LogOut className="size-4 shrink-0" aria-hidden="true" />
                     <span>{isSigningOut ? "Logging out..." : "Log out"}</span>
                  </button>
               </div>
            </div>
         ) : null}
      </div>
   )
}
