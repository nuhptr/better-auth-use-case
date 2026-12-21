"use client"

import Link from "next/link"
import { useActionState, useState } from "react"
import { INITIAL_AUTH_ACTION_STATE } from "@models/auth-forms.model"
import { signInWithEmailAction } from "@viewmodels/actions/auth.actions"
import { PasswordlessAuthPanel } from "@views/components/auth/passwordless-auth-panel"
import { SocialAuthButtons } from "@views/components/auth/social-auth-buttons"
import {
   Alert,
   Button,
   FieldError,
   Input,
   Label,
   Separator,
   TabsBar,
   type TabNavigationItem,
} from "@views/components/ui"

/**
 * Supported authentication tab identifiers rendered inside SignInSection.
 */
type SignInMethodTab = "password" | "passwordless"

/**
 * Props accepted by the minimalist SignInSection authentication form.
 */
export interface SignInSectionProperties {
   readonly callbackUrl?: string
}

/**
 * Minimalist authentication section providing a controlled hairline TabsBar
 * switching between Email & Password sign-in (`signInWithEmailAction`) and
 * Passwordless sign-in (Magic Link & Passkey), followed by OAuth social providers.
 */
export function SignInSection({ callbackUrl }: SignInSectionProperties) {
   const [activeMethodTab, setActiveMethodTab] = useState<SignInMethodTab>("password")
   const [actionState, submitSignInAction, isPending] = useActionState(
      signInWithEmailAction,
      INITIAL_AUTH_ACTION_STATE
   )

   const emailErrorMessage = actionState.fieldErrors?.email
   const passwordErrorMessage = actionState.fieldErrors?.password
   const verifyEmailHref = actionState.emailHint
      ? `/auth/verify-email?email=${encodeURIComponent(actionState.emailHint)}`
      : "/auth/verify-email"

   const signInTabItems: readonly TabNavigationItem[] = [
      {
         id: "password",
         label: "Password",
         isActive: activeMethodTab === "password",
      },
      {
         id: "passwordless",
         label: "Passwordless",
         isActive: activeMethodTab === "passwordless",
      },
   ]

   function handleSelectMethodTab(tabIdentifier: string) {
      if (tabIdentifier === "password" || tabIdentifier === "passwordless") {
         setActiveMethodTab(tabIdentifier)
      }
   }

   return (
      <div className="space-y-5">
         <TabsBar
            items={signInTabItems}
            onSelectTab={handleSelectMethodTab}
            ariaLabel="Sign-in method"
         />

         {activeMethodTab === "password" ? (
            <div role="tabpanel" aria-label="Password sign-in">
               <form action={submitSignInAction} className="space-y-5">
                  {callbackUrl ? (
                     <input type="hidden" name="callbackUrl" value={callbackUrl} />
                  ) : null}

                  {actionState.status === "error" && actionState.message ? (
                     <Alert tone="error" title="Unable to sign in">
                        <p>{actionState.message}</p>
                        {actionState.requiresVerification ? (
                           <p className="mt-2">
                              <Link
                                 href={verifyEmailHref}
                                 className="font-medium underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                              >
                                 Resend verification email
                              </Link>
                           </p>
                        ) : null}
                     </Alert>
                  ) : null}

                  <div className="space-y-1.5">
                     <Label htmlFor="sign-in-email" isRequired>
                        Email address
                     </Label>
                     <Input
                        id="sign-in-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="name@example.com"
                        required
                        disabled={isPending}
                        hasError={Boolean(emailErrorMessage)}
                        aria-describedby={emailErrorMessage ? "sign-in-email-error" : undefined}
                     />
                     <FieldError id="sign-in-email-error" errorMessage={emailErrorMessage} />
                  </div>

                  <div className="space-y-1.5">
                     <div className="flex items-center justify-between gap-2">
                        <Label htmlFor="sign-in-password" isRequired>
                           Password
                        </Label>
                        <Link
                           href="/auth/forgot-password"
                           className="rounded-sm text-xs font-medium text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                        >
                           Forgot password?
                        </Link>
                     </div>
                     <Input
                        id="sign-in-password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        required
                        disabled={isPending}
                        hasError={Boolean(passwordErrorMessage)}
                        aria-describedby={
                           passwordErrorMessage ? "sign-in-password-error" : undefined
                        }
                     />
                     <FieldError id="sign-in-password-error" errorMessage={passwordErrorMessage} />
                  </div>

                  <Button type="submit" className="w-full" isLoading={isPending}>
                     Sign in
                  </Button>
               </form>
            </div>
         ) : (
            <div role="tabpanel" aria-label="Passwordless sign-in">
               <PasswordlessAuthPanel callbackUrl={callbackUrl} />
            </div>
         )}

         <Separator label="or continue with" />

         <SocialAuthButtons callbackUrl={callbackUrl} />
      </div>
   )
}
