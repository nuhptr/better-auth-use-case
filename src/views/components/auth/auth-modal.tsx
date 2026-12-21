"use client"

import { Dialog } from "@views/components/ui"
import { SignInSection } from "@views/sections/sign-in-section"
import { SignUpSection } from "@views/sections/sign-up-section"

/**
 * Supported authentication modal view modes.
 */
export type AuthModalMode = "sign-in" | "sign-up"

/**
 * Props accepted by the interactive in-workspace AuthModal component.
 */
export interface AuthModalProperties {
   readonly isOpen: boolean
   readonly mode: AuthModalMode
   readonly callbackUrl?: string
   readonly onClose: () => void
   readonly onModeChange: (nextMode: AuthModalMode) => void
}

/**
 * Accessible modal rendering SignInSection and SignUpSection directly inside
 * the workspace shell so users can authenticate or switch modes without leaving
 * the current page.
 */
export function AuthModal({
   isOpen,
   mode,
   callbackUrl,
   onClose,
   onModeChange,
}: AuthModalProperties) {
   const isSignInMode = mode === "sign-in"

   return (
      <Dialog
         isOpen={isOpen}
         onClose={onClose}
         title={isSignInMode ? "Sign in" : "Create account"}
         description={
            isSignInMode
               ? "Enter your email and password or choose a passwordless option to access your workspace."
               : "Create a Better Auth account with email verification and granular workspace permissions."
         }
         footer={
            isSignInMode ? (
               <p className="text-center text-xs text-ink-secondary">
                  Don&apos;t have an account?{" "}
                  <button
                     type="button"
                     onClick={() => onModeChange("sign-up")}
                     className="cursor-pointer font-medium text-accent underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                     Create an account
                  </button>
               </p>
            ) : (
               <p className="text-center text-xs text-ink-secondary">
                  Already have an account?{" "}
                  <button
                     type="button"
                     onClick={() => onModeChange("sign-in")}
                     className="cursor-pointer font-medium text-accent underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                     Sign in
                  </button>
               </p>
            )
         }
      >
         {isSignInMode ? (
            <SignInSection callbackUrl={callbackUrl} />
         ) : (
            <SignUpSection callbackUrl={callbackUrl} />
         )}
      </Dialog>
   )
}
