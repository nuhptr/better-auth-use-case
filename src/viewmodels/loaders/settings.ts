import { createServerFn } from "@tanstack/react-start"
import type { PermissionCode } from "@models/permission"
import type { AccountSettingsSnapshot } from "@models/settings"
import { prismaPermissionService } from "@services/adapters/permission"
import { prismaClient } from "@services/adapters/prisma.server"
import { requireAuthenticatedSession } from "@services/guards/session"

/**
 * Serialized loader payload for the protected account profile and security
 * settings route.
 */
export interface SettingsLoaderData {
   readonly accountSnapshot: AccountSettingsSnapshot
   readonly grantedPermissions: readonly PermissionCode[]
}

/**
 * Server-side route loader resolving the authenticated user's profile,
 * credential status, two-factor flag, linked OAuth accounts, and granted PBAC
 * permissions for the settings screen.
 */
export const getSettingsLoader = createServerFn({ method: "GET" }).handler(
   async (): Promise<SettingsLoaderData> => {
      const sessionSnapshot = await requireAuthenticatedSession()

      const [userRecord, grantedPermissionSet] = await Promise.all([
         prismaClient.user.findUnique({
            where: {
               id: sessionSnapshot.user.id,
            },
            include: {
               accounts: {
                  orderBy: {
                     createdAt: "asc",
                  },
               },
            },
         }),
         prismaPermissionService.getUserPermissions(sessionSnapshot.user.id),
      ])

      const accountRecords = userRecord?.accounts ?? []
      const hasCredentialPassword = accountRecords.some(
         (accountRecord) =>
            accountRecord.providerId === "credential" && Boolean(accountRecord.password)
      )

      const accountSnapshot: AccountSettingsSnapshot = {
         user: {
            id: userRecord?.id ?? sessionSnapshot.user.id,
            email: userRecord?.email ?? sessionSnapshot.user.email,
            name: userRecord?.name ?? sessionSnapshot.user.name,
            emailVerified: userRecord?.emailVerified ?? sessionSnapshot.user.emailVerified,
            image: userRecord?.image ?? sessionSnapshot.user.image,
         },
         hasCredentialPassword,
         twoFactorEnabled: Boolean(userRecord?.twoFactorEnabled),
         linkedAccounts: accountRecords.map((accountRecord) => ({
            id: accountRecord.id,
            providerId: accountRecord.providerId,
            accountId: accountRecord.accountId,
            createdAt: accountRecord.createdAt.toISOString(),
         })),
      }

      return {
         accountSnapshot,
         grantedPermissions: Array.from(grantedPermissionSet),
      }
   }
)
