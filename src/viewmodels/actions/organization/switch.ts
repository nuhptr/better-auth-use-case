import { createServerFn } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"
import { extractFieldErrors, type AuthActionState } from "@models/auth-forms"
import { switchOrganizationSchema } from "@models/organization"
import { PERMISSION_CODES } from "@models/permission"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { evaluatePermission } from "@services/guards/permission"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error"
import { readFormField } from "@viewmodels/mappers/form-data"

/**
 * Server function ViewModel for switching the authenticated user's active
 * organization workspace context. Enforces `organization:read` via PBAC.
 */
export const setActiveOrganizationAction = createServerFn({ method: "POST" })
   .validator((formData: FormData) => formData)
   .handler(async ({ data: formData }): Promise<AuthActionState> => {
      const guardResult = await evaluatePermission(PERMISSION_CODES.ORGANIZATION_READ)

      if (!guardResult.authorized) {
         return {
            status: "error",
            message: "You do not have permission to switch organization workspaces.",
         }
      }

      const parsedInput = switchOrganizationSchema.safeParse({
         organizationId: readFormField(formData, "organizationId").trim(),
      })

      if (!parsedInput.success) {
         return {
            status: "error",
            message: "Unable to identify which organization workspace to activate.",
            fieldErrors: extractFieldErrors(parsedInput.error),
         }
      }

      const requestHeaders = getRequestHeaders()

      try {
         await betterAuthInstance.api.setActiveOrganization({
            body: {
               organizationId: parsedInput.data.organizationId,
            },
            headers: requestHeaders,
         })

         return {
            status: "success",
            message: "Active organization workspace updated.",
         }
      } catch (caughtError) {
         const mappedError = mapAuthErrorMessage(caughtError)

         return {
            status: "error",
            message: mappedError.message,
         }
      }
   })
