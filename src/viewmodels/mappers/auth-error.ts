/**
 * Normalized, user-safe authentication error payload produced by
 * `mapAuthErrorMessage` for ViewModel and UI consumption.
 */
export interface MappedAuthError {
   readonly message: string
   readonly requiresVerification: boolean
}

const DEFAULT_AUTH_ERROR_MESSAGE =
   "Something went wrong while processing your request. Please try again."

const AUTH_ERROR_CODE_MAP: Readonly<Record<string, MappedAuthError>> = {
   EMAIL_NOT_VERIFIED: {
      message:
         "Please verify your email address before signing in. You can request a fresh verification link below.",
      requiresVerification: true,
   },
   INVALID_EMAIL_OR_PASSWORD: {
      message: "Invalid email address or password. Please check your credentials and try again.",
      requiresVerification: false,
   },
   INVALID_PASSWORD: {
      message: "Invalid email address or password. Please check your credentials and try again.",
      requiresVerification: false,
   },
   USER_ALREADY_EXISTS: {
      message: "An account with this email address already exists. Try signing in instead.",
      requiresVerification: false,
   },
   USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: {
      message: "An account with this email address already exists. Try signing in instead.",
      requiresVerification: false,
   },
   INVALID_TOKEN: {
      message: "This link is invalid or has already been used. Please request a new link.",
      requiresVerification: false,
   },
   TOKEN_EXPIRED: {
      message: "This link has expired. Please request a new link to continue.",
      requiresVerification: false,
   },
   PASSWORD_TOO_SHORT: {
      message: "Password must be at least 8 characters long.",
      requiresVerification: false,
   },
   PASSWORD_TOO_LONG: {
      message: "Password exceeds the maximum allowed length.",
      requiresVerification: false,
   },
   PASSWORD_COMPROMISED: {
      message:
         "This password has appeared in a known data breach. Please choose a stronger, unique password.",
      requiresVerification: false,
   },
   TOO_MANY_REQUESTS: {
      message: "Too many attempts. Please wait a moment before trying again.",
      requiresVerification: false,
   },
   FAILED_TO_UNLINK_LAST_ACCOUNT: {
      message:
         "You cannot unlink your only sign-in method. Add another provider or set a password first.",
      requiresVerification: false,
   },
   ACCOUNT_NOT_FOUND: {
      message: "That connected provider account could not be found.",
      requiresVerification: false,
   },
   CHANGE_EMAIL_DISABLED: {
      message: "Email address updates are currently disabled for this workspace.",
      requiresVerification: false,
   },
   SESSION_EXPIRED: {
      message: "Please sign in again recently before performing this security-sensitive action.",
      requiresVerification: false,
   },
}

interface StructuredErrorLike {
   readonly code?: unknown
   readonly message?: unknown
   readonly body?: {
      readonly code?: unknown
      readonly message?: unknown
   }
}

/**
 * Extracts an error code string from Better Auth APIError instances or
 * structured error payloads.
 */
function extractErrorCode(rawError: unknown): string | null {
   if (typeof rawError !== "object" || rawError === null) {
      return null
   }

   const structuredError = rawError as StructuredErrorLike

   if (typeof structuredError.body?.code === "string" && structuredError.body.code.length > 0) {
      return structuredError.body.code
   }

   if (typeof structuredError.code === "string" && structuredError.code.length > 0) {
      return structuredError.code
   }

   return null
}

/**
 * Extracts a raw error message string from structured errors or native Error
 * instances strictly for internal allowlist classification. Raw messages are
 * never returned directly to clients.
 */
function extractErrorMessage(rawError: unknown): string | null {
   if (typeof rawError === "string" && rawError.trim().length > 0) {
      return rawError.trim()
   }

   if (typeof rawError !== "object" || rawError === null) {
      return null
   }

   const structuredError = rawError as StructuredErrorLike

   if (
      typeof structuredError.body?.message === "string" &&
      structuredError.body.message.trim().length > 0
   ) {
      return structuredError.body.message.trim()
   }

   if (typeof structuredError.message === "string" && structuredError.message.trim().length > 0) {
      return structuredError.message.trim()
   }

   return null
}

/**
 * Pure presentation mapper translating Better Auth API errors and unknown
 * thrown values into allowlisted, user-safe error messages and verification
 * flags. Unrecognized runtime or ORM errors always fall back to a generic safe
 * message so internal infrastructure details are never leaked to clients.
 */
export function mapAuthErrorMessage(rawError: unknown): MappedAuthError {
   const errorCode = extractErrorCode(rawError)

   if (errorCode && errorCode in AUTH_ERROR_CODE_MAP) {
      return AUTH_ERROR_CODE_MAP[errorCode]
   }

   const extractedMessage = extractErrorMessage(rawError)

   if (!extractedMessage) {
      return {
         message: DEFAULT_AUTH_ERROR_MESSAGE,
         requiresVerification: false,
      }
   }

   const normalizedMessage = extractedMessage.toLowerCase()

   if (
      normalizedMessage.includes("email not verified") ||
      normalizedMessage.includes("email is not verified")
   ) {
      return AUTH_ERROR_CODE_MAP.EMAIL_NOT_VERIFIED
   }

   if (
      normalizedMessage.includes("invalid email or password") ||
      normalizedMessage.includes("invalid credentials")
   ) {
      return AUTH_ERROR_CODE_MAP.INVALID_EMAIL_OR_PASSWORD
   }

   if (normalizedMessage.includes("already exists")) {
      return AUTH_ERROR_CODE_MAP.USER_ALREADY_EXISTS
   }

   if (normalizedMessage.includes("expired") && normalizedMessage.includes("token")) {
      return AUTH_ERROR_CODE_MAP.TOKEN_EXPIRED
   }

   if (normalizedMessage.includes("invalid") && normalizedMessage.includes("token")) {
      return AUTH_ERROR_CODE_MAP.INVALID_TOKEN
   }

   if (normalizedMessage.includes("compromised") || normalizedMessage.includes("data breach")) {
      return AUTH_ERROR_CODE_MAP.PASSWORD_COMPROMISED
   }

   if (normalizedMessage.includes("too many requests")) {
      return AUTH_ERROR_CODE_MAP.TOO_MANY_REQUESTS
   }

   return {
      message: DEFAULT_AUTH_ERROR_MESSAGE,
      requiresVerification: false,
   }
}
