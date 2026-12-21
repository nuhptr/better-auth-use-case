"use client"

import Link from "next/link"
import { useActionState } from "react"
import { INITIAL_AUTH_ACTION_STATE } from "@models/auth-forms.model"
import { signUpWithEmailAction } from "@viewmodels/actions/auth.actions"
import { SocialAuthButtons } from "@views/components/auth/social-auth-buttons"
import { Alert, Button, FieldError, Input, Label, Separator } from "@views/components/ui"

/**
 * Props accepted by the minimalist SignUpSection registration form.
 */
export interface SignUpSectionProperties {
   readonly callbackUrl?: string
}

/**
 * Minimalist email and password registration form wired to the React 19
 * signUpWithEmailAction Server Action with per-field validation, email
 * verification confirmation feedback, and social OAuth options.
 */
export function SignUpSection({ callbackUrl }: SignUpSectionProperties = {}) {
   const [actionState, submitSignUpAction, isPending] = useActionState(
      signUpWithEmailAction,
      INITIAL_AUTH_ACTION_STATE
   )

   const nameErrorMessage = actionState.fieldErrors?.name
   const emailErrorMessage = actionState.fieldErrors?.email
   const passwordErrorMessage = actionState.fieldErrors?.password
   const confirmPasswordErrorMessage = actionState.fieldErrors?.confirmPassword
   const verifyEmailHref = actionState.emailHint
      ? `/auth/verify-email?email=${encodeURIComponent(actionState.emailHint)}`
      : "/auth/verify-email"

   return (
      <div className="space-y-5">
         <form action={submitSignUpAction} className="space-y-5">
            {actionState.status === "success" && actionState.message ? (
               <Alert tone="success" title="Verification email sent">
                  <p>{actionState.message}</p>
                  <p className="mt-2">
                     <Link
                        href={verifyEmailHref}
                        className="font-medium underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                     >
                        Need another verification link?
                     </Link>
                  </p>
               </Alert>
            ) : null}

            {actionState.status === "error" && actionState.message ? (
               <Alert tone="error" title="Could not create account">
                  {actionState.message}
               </Alert>
            ) : null}

            <div className="space-y-1.5">
               <Label htmlFor="sign-up-name" isRequired>
                  Full name
               </Label>
               <Input
                  id="sign-up-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Ada Lovelace"
                  required
                  disabled={isPending}
                  hasError={Boolean(nameErrorMessage)}
                  aria-describedby={nameErrorMessage ? "sign-up-name-error" : undefined}
               />
               <FieldError id="sign-up-name-error" errorMessage={nameErrorMessage} />
            </div>

            <div className="space-y-1.5">
               <Label htmlFor="sign-up-email" isRequired>
                  Email address
               </Label>
               <Input
                  id="sign-up-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  required
                  disabled={isPending}
                  hasError={Boolean(emailErrorMessage)}
                  aria-describedby={emailErrorMessage ? "sign-up-email-error" : undefined}
               />
               <FieldError id="sign-up-email-error" errorMessage={emailErrorMessage} />
            </div>

            <div className="space-y-1.5">
               <Label htmlFor="sign-up-password" isRequired>
                  Password
               </Label>
               <Input
                  id="sign-up-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  required
                  disabled={isPending}
                  hasError={Boolean(passwordErrorMessage)}
                  aria-describedby={passwordErrorMessage ? "sign-up-password-error" : undefined}
               />
               <FieldError id="sign-up-password-error" errorMessage={passwordErrorMessage} />
            </div>

            <div className="space-y-1.5">
               <Label htmlFor="sign-up-confirm-password" isRequired>
                  Confirm password
               </Label>
               <Input
                  id="sign-up-confirm-password"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  required
                  disabled={isPending}
                  hasError={Boolean(confirmPasswordErrorMessage)}
                  aria-describedby={
                     confirmPasswordErrorMessage ? "sign-up-confirm-password-error" : undefined
                  }
               />
               <FieldError
                  id="sign-up-confirm-password-error"
                  errorMessage={confirmPasswordErrorMessage}
               />
            </div>

            <Button type="submit" className="w-full" isLoading={isPending}>
               Create account
            </Button>
         </form>

         <Separator label="or continue with" />

         <SocialAuthButtons callbackUrl={callbackUrl} />
      </div>
   )
}
