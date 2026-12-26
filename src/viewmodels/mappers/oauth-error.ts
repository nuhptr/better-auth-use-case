/**
 * Structured, user-safe presentation payload describing an OAuth callback
 * error together with a concrete recovery suggestion.
 */
export interface OAuthErrorPresentation {
   readonly title: string
   readonly description: string
   readonly recoveryHint: string
}

const DEFAULT_OAUTH_ERROR_PRESENTATION: OAuthErrorPresentation = {
   title: "Sign-in could not be completed",
   description:
      "The external identity provider returned an unexpected error while completing your sign-in.",
   recoveryHint:
      "Return to the sign-in screen and try again, or sign in with your email and password.",
}

const OAUTH_ERROR_PRESENTATION_MAP: Readonly<Record<string, OAuthErrorPresentation>> = {
   oauthaccountnotlinked: {
      title: "Account not linked",
      description:
         "An account with this email address already exists using a different sign-in method.",
      recoveryHint:
         "Sign in with your original email and password or provider first, then link this social account from Security Settings.",
   },
   oauth_account_not_linked: {
      title: "Account not linked",
      description:
         "An account with this email address already exists using a different sign-in method.",
      recoveryHint:
         "Sign in with your original email and password or provider first, then link this social account from Security Settings.",
   },
   access_denied: {
      title: "Authorization cancelled",
      description:
         "You cancelled the sign-in request or declined the requested permissions at the identity provider.",
      recoveryHint:
         "Restart sign-in and approve the requested profile permissions, or choose another sign-in method.",
   },
   state_mismatch: {
      title: "Sign-in session expired",
      description:
         "The security state parameter did not match your browser session, which can happen if the login tab sat open too long.",
      recoveryHint:
         "Start a fresh sign-in attempt from the sign-in page and ensure cookies are enabled in your browser.",
   },
   email_not_found: {
      title: "Email address unavailable",
      description: "The identity provider did not share a verified email address for your account.",
      recoveryHint:
         "Make sure your provider account has a verified primary email address, or sign in with email and password.",
   },
   account_already_linked: {
      title: "Provider already linked",
      description: "This external provider account is already connected to another user profile.",
      recoveryHint:
         "Sign in with the account that already owns this provider connection, or choose a different provider account.",
   },
   email_does_not_match: {
      title: "Account email does not match",
      description:
         "The email address returned by the provider does not match your currently signed-in account.",
      recoveryHint:
         "Verify that you selected the intended provider account, or try linking again from Profile & Security settings.",
   },
}

/**
 * Pure presentation mapper translating OAuth callback error codes from query
 * parameters into clear, accessible titles, descriptions, and recovery hints.
 */
export function mapOAuthErrorMessage(errorCode: string | undefined): OAuthErrorPresentation {
   if (!errorCode) {
      return DEFAULT_OAUTH_ERROR_PRESENTATION
   }

   const normalizedErrorCode = errorCode.trim().toLowerCase()

   if (normalizedErrorCode.length === 0) {
      return DEFAULT_OAUTH_ERROR_PRESENTATION
   }

   return OAUTH_ERROR_PRESENTATION_MAP[normalizedErrorCode] ?? DEFAULT_OAUTH_ERROR_PRESENTATION
}
