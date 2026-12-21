import type { ArchitectureLayerItem } from "@models/auth.model"

/**
 * Props accepted by the minimalist FoundationStatusCard presentational component.
 */
export interface FoundationStatusCardProps {
   readonly layerItem: ArchitectureLayerItem
}

/**
 * Renders a single MVVM architectural layer inside a Threads-inspired
 * minimalist hairline card.
 */
export function FoundationStatusCard({ layerItem }: FoundationStatusCardProps) {
   return (
      <article className="rounded-2xl border border-hairline bg-surface-elevated p-5 transition-colors hover:border-hairline-strong">
         <div className="flex items-baseline justify-between gap-4">
            <h3 className="text-sm font-semibold tracking-tight text-ink-primary">
               {layerItem.layerName}
            </h3>
            <code className="rounded-md border border-hairline bg-surface px-2 py-0.5 font-mono text-xs text-ink-secondary">
               {layerItem.directoryPath}
            </code>
         </div>
         <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            {layerItem.responsibility}
         </p>
      </article>
   )
}
