import { useState } from "react"
import { PasswordSignInForm } from "@views/components/auth/password-sign-in-form"
import { PasswordlessAuthPanel } from "@views/components/auth/passwordless-auth-panel"
import { SocialAuthButtons } from "@views/components/auth/social-auth-buttons"
import { Separator, TabsBar, type TabNavigationItem } from "@views/components/ui"

/**
 * Props accepted by the minimalist SignInSection authentication form.
 */
export interface SignInSectionProperties {
   readonly callbackUrl?: string
}

/**
 * Minimalist authentication section providing a controlled hairline TabsBar
 * switching between Email & Password sign-in and Passwordless sign-in,
 * followed by OAuth social providers.
 */
export function SignInSection({ callbackUrl }: SignInSectionProperties) {
   const [activeMethodTab, setActiveMethodTab] = useState<"password" | "passwordless">("password")

   const signInTabItems: readonly TabNavigationItem[] = [
      { id: "password", label: "Password", isActive: activeMethodTab === "password" },
      { id: "passwordless", label: "Passwordless", isActive: activeMethodTab === "passwordless" },
   ]

   return (
      <div className="space-y-5">
         <TabsBar
            items={signInTabItems}
            onSelectTab={(tabIdentifier) => {
               if (tabIdentifier === "password" || tabIdentifier === "passwordless") {
                  setActiveMethodTab(tabIdentifier)
               }
            }}
            ariaLabel="Sign-in method"
         />

         {activeMethodTab === "password" ? (
            <div role="tabpanel" aria-label="Password sign-in">
               <PasswordSignInForm callbackUrl={callbackUrl} />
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
