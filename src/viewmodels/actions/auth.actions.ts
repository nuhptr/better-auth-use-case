"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { ENV } from "varlock/env"
import {
   extractFieldErrors,
   forgotPasswordSchema,
   resendVerificationSchema,
   resetPasswordSchema,
   signInSchema,
   signUpSchema,
   type AuthActionState,
} from "@models/auth-forms.model"
import {
   DEFAULT_SIGN_IN_REDIRECT,
   SIGN_IN_PATH,
   TWO_FACTOR_PATH,
   sanitizeCallbackUrl,
} from "@models/routes.model"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error.mapper"

/**
 * Safely reads a string field from a submitted FormData payload.
 */
function readFormField(formData: FormData, fieldName: string): string {
   const rawValue = formData.get(fieldName)

   return typeof rawValue === "string" ? rawValue : ""
}

/**
 * Detects whether a Better Auth credential sign-in response requires an
 * intermediate two-factor verification challenge before completing login.
 */
function hasTwoFactorRedirect(signInResponse: unknown): boolean {
   if (typeof signInResponse !== "object" || signInResponse === null) {
      return false
   }

   return (
      "twoFactorRedirect" in signInResponse &&
      Boolean((signInResponse as { readonly twoFactorRedirect?: unknown }).twoFactorRedirect)
   )
}

/**
 * Server Action ViewModel for registering a new user with email and password.
 * Validates input via Zod v4, triggers Better Auth registration and outbound
 * verification email delivery, and returns accessible status feedback.
 */
export async function signUpWithEmailAction(
   previousState: AuthActionState,
   formData: FormData
): Promise<AuthActionState> {
   void previousState

   const parsedInput = signUpSchema.safeParse({
      name: readFormField(formData, "name"),
      email: readFormField(formData, "email"),
      password: readFormField(formData, "password"),
      confirmPassword: readFormField(formData, "confirmPassword"),
   })

   if (!parsedInput.success) {
      return {
         status: "error",
         message: "Please fix the highlighted fields before continuing.",
         fieldErrors: extractFieldErrors(parsedInput.error),
      }
   }

   const requestHeaders = await headers()

   try {
      await betterAuthInstance.api.signUpEmail({
         body: {
            name: parsedInput.data.name,
            email: parsedInput.data.email,
            password: parsedInput.data.password,
            callbackURL: DEFAULT_SIGN_IN_REDIRECT,
         },
         headers: requestHeaders,
      })

      return {
         status: "success",
         message: "Account created. Check your inbox for a verification link before signing in.",
         requiresVerification: true,
         emailHint: parsedInput.data.email,
      }
   } catch (caughtError) {
      const mappedError = mapAuthErrorMessage(caughtError)

      return {
         status: "error",
         message: mappedError.message,
         requiresVerification: mappedError.requiresVerification,
         emailHint: parsedInput.data.email,
      }
   }
}

/**
 * Server Action ViewModel for authenticating a user with email and password.
 * Redirects to `/auth/two-factor` when two-factor authentication is required,
 * or to the sanitized callback URL (defaulting to `/dashboard`) upon success.
 */
export async function signInWithEmailAction(
   previousState: AuthActionState,
   formData: FormData
): Promise<AuthActionState> {
   void previousState

   const rawCallbackUrl = readFormField(formData, "callbackUrl")
   const parsedInput = signInSchema.safeParse({
      email: readFormField(formData, "email"),
      password: readFormField(formData, "password"),
      callbackUrl: rawCallbackUrl || undefined,
   })

   if (!parsedInput.success) {
      return {
         status: "error",
         message: "Please enter a valid email address and password.",
         fieldErrors: extractFieldErrors(parsedInput.error),
      }
   }

   const sanitizedDestination = sanitizeCallbackUrl(parsedInput.data.callbackUrl)
   const requestHeaders = await headers()
   let redirectTarget: string | null = null

   try {
      const signInResponse = await betterAuthInstance.api.signInEmail({
         body: {
            email: parsedInput.data.email,
            password: parsedInput.data.password,
            callbackURL: sanitizedDestination,
         },
         headers: requestHeaders,
      })

      redirectTarget = hasTwoFactorRedirect(signInResponse)
         ? `${TWO_FACTOR_PATH}?callbackUrl=${encodeURIComponent(sanitizedDestination)}`
         : sanitizedDestination
   } catch (caughtError) {
      const mappedError = mapAuthErrorMessage(caughtError)

      return {
         status: "error",
         message: mappedError.message,
         requiresVerification: mappedError.requiresVerification,
         emailHint: parsedInput.data.email,
      }
   }

   revalidatePath("/")
   redirect(redirectTarget)
}

/**
 * Server Action ViewModel for terminating the active Better Auth session,
 * clearing session cookies, revalidating cached layouts, and returning the
 * user to the sign-in screen.
 */
export async function signOutAction(): Promise<void> {
   const requestHeaders = await headers()

   await betterAuthInstance.api.signOut({
      headers: requestHeaders,
   })

   revalidatePath("/")
   redirect(SIGN_IN_PATH)
}

/**
 * Server Action ViewModel for resending an email verification link to an
 * unverified account without disclosing whether an account exists.
 */
export async function resendVerificationEmailAction(
   previousState: AuthActionState,
   formData: FormData
): Promise<AuthActionState> {
   void previousState

   const parsedInput = resendVerificationSchema.safeParse({
      email: readFormField(formData, "email"),
   })

   if (!parsedInput.success) {
      return {
         status: "error",
         message: "Please enter a valid email address.",
         fieldErrors: extractFieldErrors(parsedInput.error),
      }
   }

   const requestHeaders = await headers()

   try {
      await betterAuthInstance.api.sendVerificationEmail({
         body: {
            email: parsedInput.data.email,
            callbackURL: DEFAULT_SIGN_IN_REDIRECT,
         },
         headers: requestHeaders,
      })
   } catch {
      // Intentionally swallow account-existence errors so responses remain non-leaking.
   }

   return {
      status: "success",
      message:
         "If an unverified account exists for that email address, a fresh verification link has been sent.",
      emailHint: parsedInput.data.email,
   }
}

/**
 * Server Action ViewModel for initiating a time-limited password reset flow.
 * Always returns a non-leaking confirmation message after input validation so
 * callers cannot enumerate registered email addresses.
 */
export async function requestPasswordResetAction(
   previousState: AuthActionState,
   formData: FormData
): Promise<AuthActionState> {
   void previousState

   const parsedInput = forgotPasswordSchema.safeParse({
      email: readFormField(formData, "email"),
   })

   if (!parsedInput.success) {
      return {
         status: "error",
         message: "Please enter a valid email address.",
         fieldErrors: extractFieldErrors(parsedInput.error),
      }
   }

   const requestHeaders = await headers()

   try {
      await betterAuthInstance.api.requestPasswordReset({
         body: {
            email: parsedInput.data.email,
            redirectTo: `${ENV.BETTER_AUTH_URL}/auth/reset-password`,
         },
         headers: requestHeaders,
      })
   } catch {
      // Intentionally return a generic success state to prevent email enumeration.
   }

   return {
      status: "success",
      message: "If an account matches that email address, we have sent a password reset link.",
      emailHint: parsedInput.data.email,
   }
}

/**
 * Server Action ViewModel for completing a password reset using a one-time
 * reset token and a confirmed new password.
 */
export async function resetPasswordAction(
   previousState: AuthActionState,
   formData: FormData
): Promise<AuthActionState> {
   void previousState

   const parsedInput = resetPasswordSchema.safeParse({
      token: readFormField(formData, "token"),
      newPassword: readFormField(formData, "newPassword"),
      confirmPassword: readFormField(formData, "confirmPassword"),
   })

   if (!parsedInput.success) {
      return {
         status: "error",
         message: "Please fix the highlighted fields before resetting your password.",
         fieldErrors: extractFieldErrors(parsedInput.error),
      }
   }

   const requestHeaders = await headers()

   try {
      await betterAuthInstance.api.resetPassword({
         body: {
            newPassword: parsedInput.data.newPassword,
            token: parsedInput.data.token,
         },
         headers: requestHeaders,
      })

      return {
         status: "success",
         message: "Your password has been updated. You can now sign in with your new password.",
      }
   } catch (caughtError) {
      const mappedError = mapAuthErrorMessage(caughtError)

      return {
         status: "error",
         message: mappedError.message,
      }
   }
}
