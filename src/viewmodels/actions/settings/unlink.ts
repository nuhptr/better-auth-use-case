import { createServerFn } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"
import { extractFieldErrors, type AuthActionState } from "@models/auth-forms"
import { PERMISSION_CODES } from "@models/permission"
import { unlinkAccountSchema } from "@models/settings"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { evaluatePermission } from "@services/guards/permission"
import { requireStrictAuthenticatedSession } from "@services/guards/session"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error"
import { readFormField } from "@viewmodels/mappers/form-data"

/**
 * Server function ViewModel for unlinking a connected OAuth provider account
 * from the authenticated user's profile while preserving at least one active
 * authentication method. Enforces a strict non-cached session and
 * `security:manage` via PBAC.
 */
export const unlinkAccountAction = createServerFn({ method: "POST" })
   .validator((formData: FormData) => formData)
   .handler(async ({ data: formData }): Promise<AuthActionState> => {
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

      const requestHeaders = getRequestHeaders()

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
            body: { accountId: matchingAccount.id },
            headers: requestHeaders,
         })

         return {
            status: "success",
            message: `Disconnected ${matchingAccount.providerId} from your account.`,
         }
      } catch (caughtError) {
         const mappedError = mapAuthErrorMessage(caughtError)

         return { status: "error", message: mappedError.message }
      }
   })
