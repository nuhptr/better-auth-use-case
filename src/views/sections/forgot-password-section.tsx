import { Link } from "@tanstack/react-router"
import { INITIAL_AUTH_ACTION_STATE } from "@models/auth-forms"
import { requestPasswordResetAction } from "@viewmodels/actions/auth"
import { useServerFormAction } from "@viewmodels/hooks/use-server-form-action"
import { Alert, Button, FieldError, Input, Label } from "@views/components/ui"

/**
 * Minimalist password reset request form bound to requestPasswordResetAction
 * that displays a non-leaking confirmation alert after submission.
 */
export function ForgotPasswordSection() {
   const [actionState, submitResetRequestAction, isPending] = useServerFormAction(
      requestPasswordResetAction,
      INITIAL_AUTH_ACTION_STATE
   )

   const emailErrorMessage = actionState.fieldErrors?.email

   return (
      <form action={submitResetRequestAction} className="space-y-5">
         {actionState.status === "success" && actionState.message ? (
            <Alert tone="success" title="Check your inbox">
               <p>{actionState.message}</p>
               <p className="mt-2">
                  <Link
                     to="/auth/sign-in"
                     className="font-medium underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                     Return to sign in
                  </Link>
               </p>
            </Alert>
         ) : null}

         {actionState.status === "error" && actionState.message ? (
            <Alert tone="error" title="Request could not be processed">
               {actionState.message}
            </Alert>
         ) : null}

         <div className="space-y-1.5">
            <Label htmlFor="forgot-password-email" isRequired>
               Email address
            </Label>
            <Input
               id="forgot-password-email"
               name="email"
               type="email"
               autoComplete="email"
               placeholder="name@example.com"
               required
               disabled={isPending}
               hasError={Boolean(emailErrorMessage)}
               aria-describedby={emailErrorMessage ? "forgot-password-email-error" : undefined}
            />
            <FieldError id="forgot-password-email-error" errorMessage={emailErrorMessage} />
         </div>

         <Button type="submit" className="w-full" isLoading={isPending}>
            Send reset link
         </Button>
      </form>
   )
}
