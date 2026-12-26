import { Link } from "@tanstack/react-router"
import { INITIAL_AUTH_ACTION_STATE } from "@models/auth-forms"
import { resetPasswordAction } from "@viewmodels/actions/auth"
import { useServerFormAction } from "@viewmodels/hooks/use-server-form-action"
import { Alert, Button, FieldError, Input, Label } from "@views/components/ui"

/**
 * Props accepted by the minimalist ResetPasswordSection presentation view.
 */
export interface ResetPasswordSectionProperties {
   readonly resetToken?: string
}

/**
 * Minimalist password reset form bound to resetPasswordAction. When resetToken
 * is absent, renders an accessible error alert with a recovery link to request
 * a new reset email.
 */
export function ResetPasswordSection({ resetToken }: ResetPasswordSectionProperties) {
   const [actionState, submitResetPasswordAction, isPending] = useServerFormAction(
      resetPasswordAction,
      INITIAL_AUTH_ACTION_STATE
   )

   if (!resetToken) {
      return (
         <Alert tone="error" title="Missing or invalid reset token">
            <p>
               This password reset link is incomplete or has expired. Request a fresh link to
               continue.
            </p>
            <p className="mt-2">
               <Link
                  to="/auth/forgot-password"
                  className="font-medium underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
               >
                  Request a new password reset link
               </Link>
            </p>
         </Alert>
      )
   }

   const newPasswordErrorMessage = actionState.fieldErrors?.newPassword
   const confirmPasswordErrorMessage = actionState.fieldErrors?.confirmPassword
   const tokenErrorMessage = actionState.fieldErrors?.token

   return (
      <form action={submitResetPasswordAction} className="space-y-5">
         <input type="hidden" name="token" value={resetToken} />

         {actionState.status === "success" && actionState.message ? (
            <Alert tone="success" title="Password updated">
               <p>{actionState.message}</p>
               <p className="mt-2">
                  <Link
                     to="/auth/sign-in"
                     className="font-medium underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                     Sign in with your new password
                  </Link>
               </p>
            </Alert>
         ) : null}

         {actionState.status === "error" && (actionState.message || tokenErrorMessage) ? (
            <Alert tone="error" title="Unable to reset password">
               <p>{actionState.message || tokenErrorMessage}</p>
               <p className="mt-2">
                  <Link
                     to="/auth/forgot-password"
                     className="font-medium underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                     Request a new reset link
                  </Link>
               </p>
            </Alert>
         ) : null}

         <div className="space-y-1.5">
            <Label htmlFor="reset-new-password" isRequired>
               New password
            </Label>
            <Input
               id="reset-new-password"
               name="newPassword"
               type="password"
               autoComplete="new-password"
               placeholder="Enter a new password"
               required
               disabled={isPending}
               hasError={Boolean(newPasswordErrorMessage)}
               aria-describedby={newPasswordErrorMessage ? "reset-new-password-error" : undefined}
            />
            <FieldError id="reset-new-password-error" errorMessage={newPasswordErrorMessage} />
         </div>

         <div className="space-y-1.5">
            <Label htmlFor="reset-confirm-password" isRequired>
               Confirm new password
            </Label>
            <Input
               id="reset-confirm-password"
               name="confirmPassword"
               type="password"
               autoComplete="new-password"
               placeholder="Re-enter your new password"
               required
               disabled={isPending}
               hasError={Boolean(confirmPasswordErrorMessage)}
               aria-describedby={
                  confirmPasswordErrorMessage ? "reset-confirm-password-error" : undefined
               }
            />
            <FieldError
               id="reset-confirm-password-error"
               errorMessage={confirmPasswordErrorMessage}
            />
         </div>

         <Button type="submit" className="w-full" isLoading={isPending}>
            Update password
         </Button>
      </form>
   )
}
