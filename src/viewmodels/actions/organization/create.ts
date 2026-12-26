import { createServerFn } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"
import { extractFieldErrors, type AuthActionState } from "@models/auth-forms"
import { createOrganizationSchema } from "@models/organization"
import { PERMISSION_CODES } from "@models/permission"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { evaluatePermission } from "@services/guards/permission"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error"
import { readFormField } from "@viewmodels/mappers/form-data"

/**
 * Server function ViewModel for creating a new multi-tenant organization
 * workspace. Enforces `organization:create` via PBAC before delegating
 * creation to Better Auth.
 */
export const createOrganizationAction = createServerFn({ method: "POST" })
   .validator((formData: FormData) => formData)
   .handler(async ({ data: formData }): Promise<AuthActionState> => {
      const guardResult = await evaluatePermission(PERMISSION_CODES.ORGANIZATION_CREATE)

      if (!guardResult.authorized) {
         return {
            status: "error",
            message: "You do not have permission to create organization workspaces.",
         }
      }

      const parsedInput = createOrganizationSchema.safeParse({
         name: readFormField(formData, "name"),
         slug: readFormField(formData, "slug").trim().toLowerCase(),
      })

      if (!parsedInput.success) {
         return {
            status: "error",
            message: "Please fix the highlighted organization fields before creating a workspace.",
            fieldErrors: extractFieldErrors(parsedInput.error),
         }
      }

      const requestHeaders = getRequestHeaders()

      try {
         await betterAuthInstance.api.createOrganization({
            body: {
               name: parsedInput.data.name,
               slug: parsedInput.data.slug,
            },
            headers: requestHeaders,
         })

         return {
            status: "success",
            message: `Created organization workspace "${parsedInput.data.name}".`,
         }
      } catch (caughtError) {
         const mappedError = mapAuthErrorMessage(caughtError)

         return {
            status: "error",
            message: mappedError.message,
         }
      }
   })
