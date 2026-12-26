import { createFileRoute } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { ENV } from "varlock/env"
import { sanitizeCallbackUrl } from "@models/routes"
import { buildFoundationOverview } from "@viewmodels/mappers/foundation"
import { AppShellLayout } from "@views/layouts/app-shell-layout"
import { FoundationOverviewSection } from "@views/sections/foundation-overview-section"

/**
 * Optional search parameters accepted by the workspace root index route to open
 * the in-place authentication modal.
 */
interface HomeRouteSearch {
   readonly auth?: "sign-in" | "sign-up"
   readonly callbackUrl?: string
}

/**
 * Server loader computing the non-secret foundation overview status model from
 * validated server environment configuration.
 */
const getFoundationOverviewLoader = createServerFn({ method: "GET" }).handler(async () => {
   const emailProvider = ENV.EMAIL_PROVIDER === "resend" ? "resend" : "console"

   return buildFoundationOverview({
      environmentMode: process.env.NODE_ENV ?? "development",
      emailProvider,
      authEndpointPath: "/api/auth/ok",
   })
})

/**
 * Index route wiring the foundation presentation mapper to the minimalist
 * workspace shell and overview section.
 */
export const Route = createFileRoute("/")({
   validateSearch: (rawSearch: Record<string, unknown>): HomeRouteSearch => {
      const authMode =
         rawSearch.auth === "sign-in" || rawSearch.auth === "sign-up" ? rawSearch.auth : undefined
      const callbackUrl =
         typeof rawSearch.callbackUrl === "string"
            ? sanitizeCallbackUrl(rawSearch.callbackUrl)
            : undefined

      return { auth: authMode, callbackUrl }
   },
   loader: () => getFoundationOverviewLoader(),
   component: HomeRouteComponent,
})

/**
 * Renders the foundation overview inside the shared workspace shell.
 */
function HomeRouteComponent() {
   const overviewModel = Route.useLoaderData()

   return (
      <AppShellLayout>
         <FoundationOverviewSection overviewModel={overviewModel} />
      </AppShellLayout>
   )
}
