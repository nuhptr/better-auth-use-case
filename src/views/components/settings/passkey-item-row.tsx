import { Trash2 } from "lucide-react"
import type { EnrolledPasskeyItem } from "@viewmodels/queries/passkey"
import { Badge, Button } from "@views/components/ui"

/**
 * Props accepted by the PasskeyItemRow component.
 */
export interface PasskeyItemRowProperties {
   readonly passkeyItem: EnrolledPasskeyItem
   readonly isDeletingThisPasskey: boolean
   readonly isRemovalDisabled: boolean
   readonly onDeletePasskey: (passkeyId: string) => void
}

/**
 * Formats an ISO timestamp string into a concise human-readable calendar date.
 */
function formatPasskeyDate(isoDateString: string | null): string {
   if (!isoDateString) {
      return "Recently added"
   }

   const parsedDate = new Date(isoDateString)
   if (Number.isNaN(parsedDate.getTime())) {
      return isoDateString
   }

   return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
   }).format(parsedDate)
}

/**
 * Renders a single enrolled WebAuthn passkey row with device metadata and
 * destructive removal control.
 */
export function PasskeyItemRow({
   passkeyItem,
   isDeletingThisPasskey,
   isRemovalDisabled,
   onDeletePasskey,
}: PasskeyItemRowProperties) {
   return (
      <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline bg-surface p-4">
         <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
               <p className="text-sm font-medium text-ink-primary">
                  {passkeyItem.name || "Unnamed passkey"}
               </p>
               <Badge variant="outline">{passkeyItem.deviceType}</Badge>
               {passkeyItem.backedUp ? <Badge variant="success">Synced</Badge> : null}
            </div>
            <p className="text-xs text-ink-muted">
               Added {formatPasskeyDate(passkeyItem.createdAt)}
            </p>
         </div>

         <Button
            type="button"
            variant="destructive"
            size="sm"
            isLoading={isDeletingThisPasskey}
            disabled={isRemovalDisabled}
            onClick={() => onDeletePasskey(passkeyItem.id)}
         >
            <Trash2 className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Remove</span>
         </Button>
      </li>
   )
}
