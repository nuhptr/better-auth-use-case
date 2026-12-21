"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import { extractFieldErrors, type AuthActionState } from "@models/auth-forms.model"
import { PERMISSION_CODES } from "@models/permission.model"
import {
   changePasswordSchema,
   unlinkAccountSchema,
   updateProfileSchema,
} from "@models/settings.model"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { evaluatePermission } from "@services/guards/permission.guard"
import { requireStrictAuthenticatedSession } from "@services/guards/session.guard"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error.mapper"

/**
 * Safely reads a string field from a submitted FormData payload.
 */
function readFormField(formData: FormData, fieldName: string): string {
   const rawValue = formData.get(fieldName)

   return typeof rawValue === "string" ? rawValue : ""
}

/**
 * Interprets an HTML checkbox or boolean form field as a strict boolean value.
 */
function readBooleanFormField(formData: FormData, fieldName: string): boolean {
   const rawValue = formData.get(fieldName)

   if (typeof rawValue !== "string") {
      return false
   }

   const normalizedValue = rawValue.trim().toLowerCase()

   return normalizedValue === "true" || normalizedValue === "on" || normalizedValue === "1"
}

/**
 * Server Action ViewModel for updating the authenticated user's profile
 * display name and email address. Enforces `profile:update` via PBAC before
 * delegating profile and email changes to Better Auth.
 */
export async function updateProfileAction(
   previousState: AuthActionState,
   formData: FormData
): Promise<AuthActionState> {
   void previousState

   const guardResult = await evaluatePermission(PERMISSION_CODES.PROFILE_UPDATE)

   if (!guardResult.authorized) {
      return {
         status: "error",
         message: "You do not have permission to update your profile.",
      }
   }

   const parsedInput = updateProfileSchema.safeParse({
      name: readFormField(formData, "name"),
      email: readFormField(formData, "email"),
   })

   if (!parsedInput.success) {
      return {
         status: "error",
         message: "Please fix the highlighted profile fields before saving.",
         fieldErrors: extractFieldErrors(parsedInput.error),
      }
   }

   const currentName = (guardResult.sessionSnapshot.user.name ?? "").trim()
   const currentEmail = guardResult.sessionSnapshot.user.email.trim().toLowerCase()
   const hasNameChanged = parsedInput.data.name !== currentName
   const hasEmailChanged = parsedInput.data.email !== currentEmail

   if (!hasNameChanged && !hasEmailChanged) {
      return {
         status: "success",
         message: "Your profile is already up to date.",
      }
   }

   const requestHeaders = await headers()

   try {
      if (hasNameChanged) {
         await betterAuthInstance.api.updateUser({
            body: {
               name: parsedInput.data.name,
            },
            headers: requestHeaders,
         })
      }

      if (hasEmailChanged) {
         await betterAuthInstance.api.changeEmail({
            body: {
               newEmail: parsedInput.data.email,
               callbackURL: "/settings",
            },
            headers: requestHeaders,
         })
      }

      revalidatePath("/settings")
      revalidatePath("/dashboard")

      if (hasEmailChanged) {
         return {
            status: "success",
            message:
               "Profile updated. Check your new email inbox to verify your email address change.",
         }
      }

      return {
         status: "success",
         message: "Your profile details have been updated.",
      }
   } catch (caughtError) {
      const mappedError = mapAuthErrorMessage(caughtError)

      return {
         status: "error",
         message: mappedError.message,
      }
   }
}

/**
 * Server Action ViewModel for changing the authenticated user's credential
 * password with current-password verification and optional revocation of other
 * active sessions. Enforces `security:manage` via PBAC.
 */
export async function changePasswordAction(
   previousState: AuthActionState,
   formData: FormData
): Promise<AuthActionState> {
   void previousState

   await requireStrictAuthenticatedSession()
   const guardResult = await evaluatePermission(PERMISSION_CODES.SECURITY_MANAGE)

   if (!guardResult.authorized) {
      return {
         status: "error",
         message: "You do not have permission to manage account security.",
      }
   }

   const parsedInput = changePasswordSchema.safeParse({
      currentPassword: readFormField(formData, "currentPassword"),
      newPassword: readFormField(formData, "newPassword"),
      confirmPassword: readFormField(formData, "confirmPassword"),
      revokeOtherSessions: readBooleanFormField(formData, "revokeOtherSessions"),
   })

   if (!parsedInput.success) {
      return {
         status: "error",
         message: "Please fix the highlighted password fields before continuing.",
         fieldErrors: extractFieldErrors(parsedInput.error),
      }
   }

   const requestHeaders = await headers()

   try {
      await betterAuthInstance.api.changePassword({
         body: {
            currentPassword: parsedInput.data.currentPassword,
            newPassword: parsedInput.data.newPassword,
            revokeOtherSessions: parsedInput.data.revokeOtherSessions,
         },
         headers: requestHeaders,
      })

      revalidatePath("/settings")

      return {
         status: "success",
         message: parsedInput.data.revokeOtherSessions
            ? "Your password has been updated and other active sessions were signed out."
            : "Your password has been updated.",
      }
   } catch (caughtError) {
      const mappedError = mapAuthErrorMessage(caughtError)

      return {
         status: "error",
         message: mappedError.message,
      }
   }
}

/**
 * Server Action ViewModel for unlinking a connected OAuth provider account
 * from the authenticated user's profile while preserving at least one active
 * authentication method. Enforces `security:manage` via PBAC.
 */
export async function unlinkAccountAction(
   previousState: AuthActionState,
   formData: FormData
): Promise<AuthActionState> {
   void previousState

   await requireStrictAuthenticatedSession()
   const guardResult = await evaluatePermission(PERMISSION_CODES.SECURITY_MANAGE)

   if (!guardResult.authorized) {
      return {
         status: "error",
         message: "You do not have permission to unlink connected accounts.",
      }
   }

   const rawAccountId = readFormField(formData, "accountId").trim()
   const parsedInput = unlinkAccountSchema.safeParse({
      providerId: readFormField(formData, "providerId"),
      accountId: rawAccountId.length > 0 ? rawAccountId : undefined,
   })

   if (!parsedInput.success) {
      return {
         status: "error",
         message: "Unable to identify which connected account to unlink.",
         fieldErrors: extractFieldErrors(parsedInput.error),
      }
   }

   const requestHeaders = await headers()

   try {
      const linkedAccounts = await betterAuthInstance.api.listUserAccounts({
         headers: requestHeaders,
      })

      const matchingAccount = parsedInput.data.accountId
         ? linkedAccounts.find(
              (linkedAccount) =>
                 linkedAccount.id === parsedInput.data.accountId ||
                 linkedAccount.accountId === parsedInput.data.accountId
           )
         : linkedAccounts.find(
              (linkedAccount) => linkedAccount.providerId === parsedInput.data.providerId
           )

      if (!matchingAccount) {
         return {
            status: "error",
            message: "That connected provider account could not be found.",
         }
      }

      if (
         parsedInput.data.providerId === "credential" ||
         matchingAccount.providerId === "credential"
      ) {
         return {
            status: "error",
            message: "Email and password credentials cannot be unlinked from your account.",
         }
      }

      await betterAuthInstance.api.unlinkAccount({
         body: {
            accountId: matchingAccount.id,
         },
         headers: requestHeaders,
      })

      revalidatePath("/settings")

      return {
         status: "success",
         message: `Disconnected ${matchingAccount.providerId} from your account.`,
      }
   } catch (caughtError) {
      const mappedError = mapAuthErrorMessage(caughtError)

      return {
         status: "error",
         message: mappedError.message,
      }
   }
}
