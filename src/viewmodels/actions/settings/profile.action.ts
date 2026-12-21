"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import { extractFieldErrors, type AuthActionState } from "@models/auth-forms.model"
import { PERMISSION_CODES } from "@models/permission.model"
import { updateProfileSchema } from "@models/settings.model"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { evaluatePermission } from "@services/guards/permission.guard"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error.mapper"
import { readFormField } from "@viewmodels/mappers/form-data.mapper"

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
            body: { name: parsedInput.data.name },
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

      return { status: "error", message: mappedError.message }
   }
}
