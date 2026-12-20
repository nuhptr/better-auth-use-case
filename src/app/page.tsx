import { ENV } from "varlock/env"
import { buildFoundationOverview } from "@viewmodels/mappers/foundation.mapper"
import { AppShellLayout } from "@views/layouts/app-shell-layout"
import { FoundationOverviewSection } from "@views/sections/foundation-overview-section"

/**
 * Thin App Router composition root wiring the foundation presentation mapper
 * to the minimalist shell and overview section.
 */
export default function HomePage() {
   const emailProvider = ENV.EMAIL_PROVIDER === "resend" ? "resend" : "console"
   const overviewModel = buildFoundationOverview({
      environmentMode: process.env.NODE_ENV ?? "development",
      emailProvider,
      authEndpointPath: "/api/auth/ok",
   })

   return (
      <AppShellLayout>
         <FoundationOverviewSection overviewModel={overviewModel} />
      </AppShellLayout>
   )
}
