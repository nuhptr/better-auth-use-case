import type { Metadata } from "next"
import type { AccountSettingsSnapshot } from "@models/settings.model"
import { prismaPermissionService } from "@services/adapters/permission.adapter"
import { prismaClient } from "@services/adapters/prisma.client"
import { requireAuthenticatedSession } from "@services/guards/session.guard"
import { ProfileSettingsSection } from "@views/sections/profile-settings-section"

/**
 * Metadata for the protected account profile and security settings route.
 */
export const metadata: Metadata = {
   title: "Profile & Security | Better Auth Use Case",
   description:
      "Update your profile, rotate your password, configure two-factor authentication, and manage linked social accounts.",
}

/**
 * Thin App Router Server Component loading the authenticated user's
 * AccountSettingsSnapshot and effective PBAC permissions before rendering
 * ProfileSettingsSection.
 */
export default async function SettingsPage() {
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

   return (
      <ProfileSettingsSection
         accountSnapshot={accountSnapshot}
         grantedPermissions={Array.from(grantedPermissionSet)}
      />
   )
}
