import { createFileRoute } from "@tanstack/react-router"
import { getSettingsLoader } from "@viewmodels/loaders/settings"
import { ProfileSettingsSection } from "@views/sections/profile-settings-section"

/**
 * Protected account profile and security settings route loading the user's
 * `AccountSettingsSnapshot` and effective PBAC permissions via `getSettingsLoader`.
 */
export const Route = createFileRoute("/settings/")({
   loader: () => getSettingsLoader(),
   head: () => ({
      meta: [
         { title: "Profile & Security | Better Auth Use Case" },
         {
            name: "description",
            content:
               "Update your profile, rotate your password, configure two-factor authentication, and manage linked social accounts.",
         },
      ],
   }),
   component: SettingsIndexComponent,
})

/**
 * Renders the profile and security settings section with server-loaded data.
 */
function SettingsIndexComponent() {
   const loaderData = Route.useLoaderData()

   return (
      <ProfileSettingsSection
         accountSnapshot={loaderData.accountSnapshot}
         grantedPermissions={loaderData.grantedPermissions}
      />
   )
}
