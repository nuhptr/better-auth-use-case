import { createFileRoute } from "@tanstack/react-router"
import { buildPageHeadMetadata } from "@models/seo"
import { getSettingsLoader } from "@viewmodels/loaders/settings"
import { ProfileSettingsSection } from "@views/sections/profile-settings-section"

/**
 * Protected account profile and security settings route loading the user's
 * `AccountSettingsSnapshot` and effective PBAC permissions via `getSettingsLoader`.
 */
export const Route = createFileRoute("/settings/")({
   loader: () => getSettingsLoader(),
   head: () =>
      buildPageHeadMetadata({
         title: "Profile & Security",
         description:
            "Update your profile, rotate your password, configure two-factor authentication, and manage linked social accounts.",
         pathname: "/settings",
         indexable: false,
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
