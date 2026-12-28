import { useQueryClient } from "@tanstack/react-query"
import { useLocation, useRouter } from "@tanstack/react-router"
import { useEffect, useRef, useState } from "react"
import { betterAuthClient } from "@services/adapters/auth-client"
import { AuthModal, type AuthModalMode } from "@views/components/auth/auth-modal"
import { HeaderAccountMenu } from "@views/components/navigation/header-account-menu"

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
 * Props accepted by the HeaderAccountControl component.
 */
export interface HeaderAccountControlProperties {
   readonly enableUrlAuthModal?: boolean
}

/**
 * Interactive header account control supporting URL-triggered and click-triggered
 * Sign-in/Sign-up modals when unauthenticated, and an account pop-up menu with
 * Log out when authenticated.
 */
export function HeaderAccountControl({
   enableUrlAuthModal = true,
}: HeaderAccountControlProperties = {}) {
   const router = useRouter()
   const queryClient = useQueryClient()
   const currentPathname = useLocation({ select: (location) => location.pathname })
   const searchParameters = useLocation({
      select: (location) => new URLSearchParams(location.searchStr),
   })
   const { data: activeSession, isPending } = betterAuthClient.useSession()

   const requestedAuthParam = searchParameters.get("auth")
   const requestedCallbackUrl = searchParameters.get("callbackUrl") ?? undefined
   const urlModalMode: AuthModalMode | null =
      enableUrlAuthModal && (requestedAuthParam === "sign-in" || requestedAuthParam === "sign-up")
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
         void router.navigate({ to: currentPathname, replace: true })
      }
   }

   async function handleSignOut() {
      setIsSigningOut(true)

      try {
         await betterAuthClient.signOut()
         queryClient.clear()
         router.clearCache()
         setIsMenuOpen(false)
         await router.navigate({ to: "/", search: { auth: "sign-in" } })
         await router.invalidate()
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
         <HeaderAccountMenu
            displayName={displayName}
            email={activeSession.user.email}
            profileInitials={profileInitials}
            isMenuOpen={isMenuOpen}
            isSigningOut={isSigningOut}
            menuContainerReference={menuContainerReference}
            onToggleMenu={() => setIsMenuOpen((previousOpen) => !previousOpen)}
            onCloseMenu={() => setIsMenuOpen(false)}
            onSignOut={handleSignOut}
         />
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
