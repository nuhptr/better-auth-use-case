import { createServerFn } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"
import { extractFieldErrors, type AuthActionState } from "@models/auth-forms"
import { acceptInvitationSchema } from "@models/organization"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { requireAuthenticatedSession } from "@services/guards/session"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error"
import { readFormField } from "@viewmodels/mappers/form-data"

/**
 * Server function ViewModel for accepting a pending organization workspace
 * invitation on behalf of the currently authenticated user.
 */
export const acceptOrganizationInvitationAction = createServerFn({ method: "POST" })
   .validator((formData: FormData) => formData)
   .handler(async ({ data: formData }): Promise<AuthActionState> => {
      await requireAuthenticatedSession()

      const parsedInput = acceptInvitationSchema.safeParse({
         invitationId: readFormField(formData, "invitationId").trim(),
      })

      if (!parsedInput.success) {
         return {
            status: "error",
            message: "Invitation identifier is missing or invalid.",
            fieldErrors: extractFieldErrors(parsedInput.error),
         }
      }

      const requestHeaders = getRequestHeaders()

      try {
         await betterAuthInstance.api.acceptInvitation({
            body: {
               invitationId: parsedInput.data.invitationId,
            },
            headers: requestHeaders,
         })

         return {
            status: "success",
            message: "Invitation accepted. You are now a member of this organization.",
         }
      } catch (caughtError) {
         const mappedError = mapAuthErrorMessage(caughtError)

         return {
            status: "error",
            message: mappedError.message,
         }
      }
   })
