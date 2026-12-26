import { Link } from "@tanstack/react-router"
import { mapOAuthErrorMessage } from "@viewmodels/mappers/oauth-error"
import { Alert, Badge } from "@views/components/ui"

/**
 * Props accepted by the minimalist AuthErrorSection recovery screen.
 */
export interface AuthErrorSectionProperties {
   readonly errorCode?: string
}

/**
 * Accessible authentication error view translating OAuth and callback error
 * codes via `mapOAuthErrorMessage` into clear recovery guidance and links back
 * to sign-in or account registration.
 */
export function AuthErrorSection({ errorCode }: AuthErrorSectionProperties) {
   const errorPresentation = mapOAuthErrorMessage(errorCode)
   const normalizedErrorCode = errorCode?.trim()

   return (
      <div className="space-y-6">
         <Alert tone="error" title={errorPresentation.title}>
            <p>{errorPresentation.description}</p>
            <p className="mt-2 font-medium">{errorPresentation.recoveryHint}</p>
         </Alert>

         {normalizedErrorCode ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-hairline bg-surface px-4 py-3 text-xs">
               <span className="font-medium text-ink-secondary">Error code</span>
               <Badge variant="outline" className="font-mono">
                  {normalizedErrorCode}
               </Badge>
            </div>
         ) : null}

         <div className="flex flex-col gap-2.5 sm:flex-row">
            <Link
               to="/auth/sign-in"
               className="inline-flex h-10 flex-1 items-center justify-center rounded-xl border border-accent bg-accent px-4 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
               Return to sign in
            </Link>

            <Link
               to="/auth/sign-up"
               className="inline-flex h-10 flex-1 items-center justify-center rounded-xl border border-hairline-strong bg-surface-elevated px-4 text-sm font-medium text-ink-primary transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
               Create account
            </Link>
         </div>
      </div>
   )
}
