import { createServerFn } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"
import { extractFieldErrors, type AuthActionState } from "@models/auth-forms"
import { PERMISSION_CODES } from "@models/permission"
import { updateProfileSchema } from "@models/settings"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { evaluatePermission } from "@services/guards/permission"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error"
import { readFormField } from "@viewmodels/mappers/form-data"

/**
 * Server function ViewModel for updating the authenticated user's profile
 * display name and email address. Enforces `profile:update` via PBAC before
 * delegating profile and email changes to Better Auth.
 */
export const updateProfileAction = createServerFn({ method: "POST" })
   .validator((formData: FormData) => formData)
   .handler(async ({ data: formData }): Promise<AuthActionState> => {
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

      const requestHeaders = getRequestHeaders()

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
   })
