import { z } from "zod"

/**
 * Standardized state contract returned by authentication Server Actions and
 * consumed by React 19 `useActionState` client forms.
 */
export interface AuthActionState {
   readonly status: "idle" | "success" | "error"
   readonly message: string | null
   readonly fieldErrors?: Readonly<Record<string, string>>
   readonly requiresVerification?: boolean
   readonly emailHint?: string
}

/**
 * Default initial state for every authentication form before the user submits.
 */
export const INITIAL_AUTH_ACTION_STATE: AuthActionState = {
   status: "idle",
   message: null,
}

/**
 * Zod v4 validation schema for email and password account registration.
 */
export const signUpSchema = z
   .object({
      name: z
         .string()
         .trim()
         .min(2, "Name must be at least 2 characters")
         .max(100, "Name must be 100 characters or fewer"),
      email: z.email("Enter a valid email address").trim().toLowerCase(),
      password: z
         .string()
         .min(8, "Password must be at least 8 characters")
         .max(128, "Password must be 128 characters or fewer"),
      confirmPassword: z.string().min(1, "Please confirm your password"),
   })
   .refine((parsedInput) => parsedInput.password === parsedInput.confirmPassword, {
      path: ["confirmPassword"],
      message: "Passwords do not match",
   })

/**
 * Validated input type for email and password account registration.
 */
export type SignUpInput = z.infer<typeof signUpSchema>

/**
 * Zod v4 validation schema for email and password credential sign-in.
 */
export const signInSchema = z.object({
   email: z.email("Enter a valid email address").trim().toLowerCase(),
   password: z.string().min(1, "Password is required"),
   callbackUrl: z.string().optional(),
})

/**
 * Validated input type for email and password credential sign-in.
 */
export type SignInInput = z.infer<typeof signInSchema>

/**
 * Zod v4 validation schema for requesting a fresh email verification link.
 */
export const resendVerificationSchema = z.object({
   email: z.email("Enter a valid email address").trim().toLowerCase(),
})

/**
 * Validated input type for requesting a fresh email verification link.
 */
export type ResendVerificationInput = z.infer<typeof resendVerificationSchema>

/**
 * Zod v4 validation schema for requesting a time-limited password reset link.
 */
export const forgotPasswordSchema = z.object({
   email: z.email("Enter a valid email address").trim().toLowerCase(),
})

/**
 * Validated input type for requesting a password reset email.
 */
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>

/**
 * Zod v4 validation schema for completing a password reset with a one-time
 * token and a confirmed new password.
 */
export const resetPasswordSchema = z
   .object({
      token: z.string().trim().min(1, "Reset token is missing or invalid"),
      newPassword: z
         .string()
         .min(8, "Password must be at least 8 characters")
         .max(128, "Password must be 128 characters or fewer"),
      confirmPassword: z.string().min(1, "Please confirm your new password"),
   })
   .refine((parsedInput) => parsedInput.newPassword === parsedInput.confirmPassword, {
      path: ["confirmPassword"],
      message: "Passwords do not match",
   })

/**
 * Validated input type for completing a password reset.
 */
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>

/**
 * Converts a Zod v4 validation error into a flat field-name-to-message record
 * suitable for accessible inline form error display.
 */
export function extractFieldErrors(validationError: z.ZodError): Readonly<Record<string, string>> {
   const fieldErrors: Record<string, string> = {}

   for (const validationIssue of validationError.issues) {
      const firstPathSegment = validationIssue.path[0]

      if (typeof firstPathSegment === "string" && !(firstPathSegment in fieldErrors)) {
         fieldErrors[firstPathSegment] = validationIssue.message
      }
   }

   return fieldErrors
}
