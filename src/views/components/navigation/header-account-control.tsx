"use client"

import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useRef, useState } from "react"
import { Building2, ChevronDown, Laptop, LayoutGrid, LogOut, UserRound } from "lucide-react"
import { betterAuthClient } from "@services/adapters/better-auth.client"
import { AuthModal, type AuthModalMode } from "@views/components/auth/auth-modal"

/**
 * Extracts up to two uppercase initials from a display name or email address
 * for the minimalist header profile avatar.
 */
function buildProfileInitials(displayName: string | null | undefined, email: string): string {
   const trimmedName = displayName?.trim()

   if (trimmedName && trimmedName.length > 0) {
      const nameParts = trimmedName.split(/\s+/).filter(Boolean)
      const firstInitial = nameParts[0]?.charAt(0) ?? ""
      const secondInitial = nameParts.length > 1 ? (nameParts[1]?.charAt(0) ?? "") : ""
      return `${firstInitial}${secondInitial}`.toUpperCase() || email.charAt(0).toUpperCase()
   }

   return email.charAt(0).toUpperCase()
}

/**
 * Inner interactive header account control supporting URL-triggered and
 * click-triggered Sign-in/Sign-up modals when unauthenticated, and an account
 * pop-up menu with Log out when authenticated.
 */
function HeaderAccountControlContent() {
   const router = useRouter()
   const currentPathname = usePathname()
   const searchParameters = useSearchParams()
   const { data: activeSession, isPending } = betterAuthClient.useSession()

   const requestedAuthParam = searchParameters.get("auth")
   const requestedCallbackUrl = searchParameters.get("callbackUrl") ?? undefined
   const urlModalMode: AuthModalMode | null =
      requestedAuthParam === "sign-in" || requestedAuthParam === "sign-up"
         ? requestedAuthParam
         : null

   const [localModalMode, setLocalModalMode] = useState<AuthModalMode | null>(null)
   const [isMenuOpen, setIsMenuOpen] = useState(false)
   const [isSigningOut, setIsSigningOut] = useState(false)
   const menuContainerReference = useRef<HTMLDivElement | null>(null)

   const activeModalMode = activeSession?.user ? null : (localModalMode ?? urlModalMode)

   useEffect(() => {
      if (!isMenuOpen) {
         return
      }

      const handlePointerDown = (pointerEvent: MouseEvent) => {
         const clickedNode = pointerEvent.target as Node | null
         if (
            menuContainerReference.current &&
            clickedNode &&
            !menuContainerReference.current.contains(clickedNode)
         ) {
            setIsMenuOpen(false)
         }
      }

      const handleKeyDown = (keyboardEvent: KeyboardEvent) => {
         if (keyboardEvent.key === "Escape") {
            setIsMenuOpen(false)
         }
      }

      document.addEventListener("mousedown", handlePointerDown)
      document.addEventListener("keydown", handleKeyDown)

      return () => {
         document.removeEventListener("mousedown", handlePointerDown)
         document.removeEventListener("keydown", handleKeyDown)
      }
   }, [isMenuOpen])

   function handleCloseAuthModal() {
      setLocalModalMode(null)
      if (urlModalMode !== null) {
         router.replace(currentPathname)
      }
   }

   async function handleSignOut() {
      setIsSigningOut(true)

      try {
         await betterAuthClient.signOut()
         setIsMenuOpen(false)
         router.push("/?auth=sign-in")
         router.refresh()
      } finally {
         setIsSigningOut(false)
      }
   }

   if (isPending) {
      return (
         <div
            aria-hidden="true"
            className="h-8 w-28 animate-pulse rounded-full border border-hairline bg-surface"
         />
      )
   }

   if (activeSession?.user) {
      const displayName = activeSession.user.name?.trim() || activeSession.user.email
      const profileInitials = buildProfileInitials(
         activeSession.user.name,
         activeSession.user.email
      )

      return (
         <div ref={menuContainerReference} className="relative">
            <button
               type="button"
               aria-haspopup="menu"
               aria-expanded={isMenuOpen}
               aria-label={`Account menu for ${displayName}`}
               onClick={() => setIsMenuOpen((previousOpen) => !previousOpen)}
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
                     <p className="truncate text-sm font-semibold text-ink-primary">
                        {displayName}
                     </p>
                     <p className="truncate text-xs text-ink-muted">{activeSession.user.email}</p>
                  </div>

                  <div className="p-1.5">
                     <Link
                        href="/dashboard"
                        role="menuitem"
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-ink-secondary transition-colors hover:bg-surface hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                     >
                        <LayoutGrid className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
                        <span>Dashboard</span>
                     </Link>

                     <Link
                        href="/settings"
                        role="menuitem"
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-ink-secondary transition-colors hover:bg-surface hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                     >
                        <UserRound className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
                        <span>Profile &amp; Security</span>
                     </Link>

                     <Link
                        href="/settings/sessions"
                        role="menuitem"
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-ink-secondary transition-colors hover:bg-surface hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                     >
                        <Laptop className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
                        <span>Sessions &amp; Devices</span>
                     </Link>

                     <Link
                        href="/organizations"
                        role="menuitem"
                        onClick={() => setIsMenuOpen(false)}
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
                        onClick={handleSignOut}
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

   return (
      <>
         <div className="flex items-center gap-2">
            <button
               type="button"
               onClick={() => setLocalModalMode("sign-in")}
               className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-hairline-strong bg-surface-elevated px-3.5 text-xs font-medium text-ink-primary shadow-2xs transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
               Sign in
            </button>

            <button
               type="button"
               onClick={() => setLocalModalMode("sign-up")}
               className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-accent bg-accent px-3.5 text-xs font-medium text-accent-foreground shadow-xs transition-colors hover:border-accent-hover hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
               Sign up
            </button>
         </div>

         <AuthModal
            isOpen={activeModalMode !== null}
            mode={activeModalMode ?? "sign-in"}
            callbackUrl={requestedCallbackUrl}
            onClose={handleCloseAuthModal}
            onModeChange={(nextMode) => setLocalModalMode(nextMode)}
         />
      </>
   )
}

/**
 * Suspense-wrapped header account control safe for both static and dynamic
 * Next.js 16 App Router pages.
 */
export function HeaderAccountControl() {
   return (
      <Suspense
         fallback={
            <div
               aria-hidden="true"
               className="h-8 w-28 animate-pulse rounded-full border border-hairline bg-surface"
            />
         }
      >
         <HeaderAccountControlContent />
      </Suspense>
   )
}
