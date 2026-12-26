import { createServerFn } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"
import { extractFieldErrors, type AuthActionState } from "@models/auth-forms"
import { inviteMemberSchema } from "@models/organization"
import { PERMISSION_CODES } from "@models/permission"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { evaluatePermission } from "@services/guards/permission"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error"
import { readFormField } from "@viewmodels/mappers/form-data"

/**
 * Server function ViewModel for inviting a member to an organization workspace
 * by email address and role. Enforces `organization:members:invite` scoped to
 * the target `organizationId` via PBAC before calling Better Auth.
 */
export const inviteOrganizationMemberAction = createServerFn({ method: "POST" })
   .validator((formData: FormData) => formData)
   .handler(async ({ data: formData }): Promise<AuthActionState> => {
      const rawOrganizationId = readFormField(formData, "organizationId").trim()
      const guardResult = await evaluatePermission(
         PERMISSION_CODES.ORGANIZATION_MEMBERS_INVITE,
         rawOrganizationId.length > 0 ? rawOrganizationId : undefined
      )

      if (!guardResult.authorized) {
         return {
            status: "error",
            message: "You do not have permission to invite members to this organization.",
         }
      }

      const parsedInput = inviteMemberSchema.safeParse({
         organizationId: rawOrganizationId,
         email: readFormField(formData, "email"),
         role: readFormField(formData, "role").trim(),
      })

      if (!parsedInput.success) {
         return {
            status: "error",
            message: "Please fix the highlighted invitation fields before sending.",
            fieldErrors: extractFieldErrors(parsedInput.error),
         }
      }

      const requestHeaders = getRequestHeaders()

      try {
         await betterAuthInstance.api.createInvitation({
            body: {
               organizationId: parsedInput.data.organizationId,
               email: parsedInput.data.email,
               role: parsedInput.data.role,
            },
            headers: requestHeaders,
         })

         return {
            status: "success",
            message: `Invitation sent to ${parsedInput.data.email}.`,
         }
      } catch (caughtError) {
         const mappedError = mapAuthErrorMessage(caughtError)

         return {
            status: "error",
            message: mappedError.message,
         }
      }
   })
