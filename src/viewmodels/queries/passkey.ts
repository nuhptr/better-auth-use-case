import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { betterAuthClient } from "@services/adapters/auth-client"

/**
 * Presentation summary for an enrolled WebAuthn passkey in security settings.
 */
export interface EnrolledPasskeyItem {
   readonly id: string
   readonly name: string | null
   readonly deviceType: string
   readonly backedUp: boolean
   readonly createdAt: string | null
}

/**
 * Cache key for the authenticated user's enrolled WebAuthn passkeys.
 */
export const PASSKEYS_QUERY_KEY = ["account", "passkeys"] as const

/**
 * Normalizes a raw passkey record returned by Better Auth into an immutable item.
 */
function normalizePasskeyRecord(rawPasskey: {
   readonly id: string
   readonly name?: string | null
   readonly deviceType?: string
   readonly backedUp?: boolean
   readonly createdAt?: Date | string | null
}): EnrolledPasskeyItem {
   const formattedCreatedAt =
      rawPasskey.createdAt instanceof Date
         ? rawPasskey.createdAt.toISOString()
         : typeof rawPasskey.createdAt === "string"
           ? rawPasskey.createdAt
           : null

   return {
      id: rawPasskey.id,
      name: rawPasskey.name ?? null,
      deviceType: rawPasskey.deviceType ?? "singleDevice",
      backedUp: Boolean(rawPasskey.backedUp),
      createdAt: formattedCreatedAt,
   }
}

/**
 * TanStack Query hook fetching and caching the user's enrolled passkeys.
 */
export function usePasskeysQuery(initialPasskeys?: readonly EnrolledPasskeyItem[]) {
   return useQuery({
      queryKey: PASSKEYS_QUERY_KEY,
      initialData: initialPasskeys,
      queryFn: async (): Promise<readonly EnrolledPasskeyItem[]> => {
         const listResponse = await betterAuthClient.passkey.listUserPasskeys()

         if (listResponse?.error) {
            throw new Error(
               listResponse.error.message ?? "Unable to load your enrolled passkeys right now."
            )
         }

         const passkeyRecords = Array.isArray(listResponse?.data) ? listResponse.data : []
         return passkeyRecords.map(normalizePasskeyRecord)
      },
   })
}

/**
 * TanStack Query mutation registering a new WebAuthn passkey and refreshing cache.
 */
export function useAddPasskeyMutation() {
   const queryClient = useQueryClient()

   return useMutation({
      mutationFn: async (rawLabel: string) => {
         const trimmedLabel = rawLabel.trim()
         const addResponse = await betterAuthClient.passkey.addPasskey({
            name: trimmedLabel.length > 0 ? trimmedLabel : undefined,
         })

         if (addResponse?.error) {
            throw new Error(
               addResponse.error.message ??
                  "Passkey registration was cancelled or failed. Please try again."
            )
         }

         return addResponse.data
      },
      onSuccess: async () => {
         await queryClient.invalidateQueries({ queryKey: PASSKEYS_QUERY_KEY })
      },
   })
}

/**
 * TanStack Query mutation removing an enrolled passkey and updating cache immediately.
 */
export function useDeletePasskeyMutation() {
   const queryClient = useQueryClient()

   return useMutation({
      mutationFn: async (passkeyId: string) => {
         const deleteResponse = await betterAuthClient.passkey.deletePasskey({ id: passkeyId })

         if (deleteResponse?.error) {
            throw new Error(
               deleteResponse.error.message ?? "Unable to remove the selected passkey."
            )
         }

         return passkeyId
      },
      onSuccess: (removedPasskeyId) => {
         queryClient.setQueryData<readonly EnrolledPasskeyItem[]>(
            PASSKEYS_QUERY_KEY,
            (previousPasskeys = []) =>
               previousPasskeys.filter((passkeyItem) => passkeyItem.id !== removedPasskeyId)
         )
      },
   })
}
