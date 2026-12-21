import type { FoundationOverviewModel } from "@models/auth.model"
import { FoundationStatusCard } from "@views/components/shared/foundation-status-card"

/**
 * Props accepted by the FoundationOverviewSection composed view.
 */
export interface FoundationOverviewSectionProps {
   readonly overviewModel: FoundationOverviewModel
}

/**
 * Presents the Better Auth MVVM foundation status, runtime metadata, and
 * layer boundaries in a clean minimalist layout.
 */
export function FoundationOverviewSection({ overviewModel }: FoundationOverviewSectionProps) {
   return (
      <section aria-labelledby="foundation-heading" className="space-y-10">
         <header className="space-y-3 border-b border-hairline pb-8">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
               Foundation Ready
            </p>
            <h1
               id="foundation-heading"
               className="text-3xl font-semibold tracking-tight text-ink-primary"
            >
               {overviewModel.applicationTitle}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
               {overviewModel.subtitle}
            </p>
         </header>

         <dl
            aria-label="Runtime configuration summary"
            className="grid grid-cols-1 gap-4 sm:grid-cols-3"
         >
            <div className="rounded-2xl border border-hairline bg-surface p-4">
               <dt className="text-xs font-medium text-ink-muted">Auth Health Endpoint</dt>
               <dd className="mt-1 font-mono text-sm text-ink-primary">
                  <a
                     href={overviewModel.authEndpointPath}
                     className="underline decoration-hairline-strong underline-offset-4 hover:decoration-ink-primary focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                     {overviewModel.authEndpointPath}
                  </a>
               </dd>
            </div>

            <div className="rounded-2xl border border-hairline bg-surface p-4">
               <dt className="text-xs font-medium text-ink-muted">Email Adapter</dt>
               <dd className="mt-1 text-sm font-medium text-ink-primary">
                  {overviewModel.emailProviderLabel}
               </dd>
            </div>

            <div className="rounded-2xl border border-hairline bg-surface p-4">
               <dt className="text-xs font-medium text-ink-muted">Environment</dt>
               <dd className="mt-1 font-mono text-sm text-ink-primary">
                  {overviewModel.environmentMode}
               </dd>
            </div>
         </dl>

         <div className="space-y-4">
            <h2 className="text-sm font-semibold tracking-tight text-ink-primary">
               MVVM Layer Boundaries
            </h2>
            <div className="grid grid-cols-1 gap-3">
               {overviewModel.architectureLayers.map((layerItem) => (
                  <FoundationStatusCard key={layerItem.layerName} layerItem={layerItem} />
               ))}
            </div>
         </div>
      </section>
   )
}
