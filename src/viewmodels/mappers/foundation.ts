import type { ArchitectureLayerItem, FoundationOverviewModel } from "@models/auth"

/**
 * Input configuration passed to the foundation overview presentation mapper.
 */
export interface FoundationOverviewInput {
   readonly environmentMode: string
   readonly emailProvider: "console" | "resend"
   readonly authEndpointPath: string
}

const DEFAULT_ARCHITECTURE_LAYERS: readonly ArchitectureLayerItem[] = [
   {
      layerName: "Models",
      directoryPath: "src/models/",
      responsibility: "Domain interfaces, Zod v4 schemas, and granular permission definitions.",
   },
   {
      layerName: "Services",
      directoryPath: "src/services/",
      responsibility:
         "Dependency-inverted ports and concrete Prisma v7, Better Auth, and email adapters.",
   },
   {
      layerName: "ViewModels",
      directoryPath: "src/viewmodels/",
      responsibility:
         "TanStack Start server functions, route loaders, React 19 hooks, and pure presentation mappers.",
   },
   {
      layerName: "Views",
      directoryPath: "src/views/",
      responsibility:
         "Threads-inspired minimalist layouts, accessible UI primitives, and sections.",
   },
   {
      layerName: "TanStack Router",
      directoryPath: "src/routes/",
      responsibility:
         "Thin TanStack Start file-based routes, SEO endpoints, and the Better Auth catch-all API handler.",
   },
]

/**
 * Maps runtime environment metadata into an immutable presentation model for
 * the foundation landing page. Kept pure so it can be unit tested with bun test
 * without booting TanStack Start or PostgreSQL.
 */
export function buildFoundationOverview(
   overviewInput: FoundationOverviewInput
): FoundationOverviewModel {
   const normalizedEnvironment = overviewInput.environmentMode.trim() || "development"
   const emailProviderLabel =
      overviewInput.emailProvider === "resend" ? "Resend (Production)" : "Console (Local)"

   return {
      applicationTitle: "Better Auth Use Case",
      subtitle:
         "Reference TanStack Start authentication architecture built with MVVM, SOLID dependency inversion, Prisma v7, and varlock.",
      authEndpointPath: overviewInput.authEndpointPath,
      environmentMode: normalizedEnvironment,
      emailProviderLabel,
      architectureLayers: DEFAULT_ARCHITECTURE_LAYERS,
   }
}
