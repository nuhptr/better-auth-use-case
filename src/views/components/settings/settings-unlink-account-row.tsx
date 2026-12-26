import { INITIAL_AUTH_ACTION_STATE } from "@models/auth-forms"
import type { LinkedAccountSummary } from "@models/settings"
import { unlinkAccountAction } from "@viewmodels/actions/settings"
import { useServerFormAction } from "@viewmodels/hooks/use-server-form-action"
import { formatShortCalendarDate } from "@viewmodels/mappers/date-format"
import { Alert, Badge, Button } from "@views/components/ui"

/**
 * Formats a Better Auth provider identifier into a human-friendly display label.
 */
export function formatProviderDisplayName(providerId: string): string {
   switch (providerId.toLowerCase()) {
      case "github":
         return "GitHub"
      case "google":
         return "Google"
      case "credential":
         return "Email & Password"
      default:
         return providerId
   }
}

/**
 * Props accepted by the SettingsUnlinkAccountRow component.
 */
export interface SettingsUnlinkAccountRowProperties {
   readonly linkedAccount: LinkedAccountSummary
   readonly canUnlinkAccount: boolean
}

/**
 * Renders a single linked authentication provider row with an isolated
 * `useServerFormAction` unlink form so feedback stays scoped to that provider.
 */
export function SettingsUnlinkAccountRow({
   linkedAccount,
   canUnlinkAccount,
}: SettingsUnlinkAccountRowProperties) {
   const [unlinkState, submitUnlinkAction, isUnlinking] = useServerFormAction(
      unlinkAccountAction,
      INITIAL_AUTH_ACTION_STATE
   )

   const isCredentialAccount = linkedAccount.providerId === "credential"

   return (
      <li className="space-y-3 rounded-xl border border-hairline bg-surface p-4">
         <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
               <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-ink-primary">
                     {formatProviderDisplayName(linkedAccount.providerId)}
                  </p>
                  <Badge variant="outline" className="font-mono">
                     {linkedAccount.providerId}
                  </Badge>
               </div>
               <p className="text-xs text-ink-muted">
                  Connected {formatShortCalendarDate(linkedAccount.createdAt)}
               </p>
            </div>

            {!isCredentialAccount && canUnlinkAccount ? (
               <form action={submitUnlinkAction}>
                  <input type="hidden" name="providerId" value={linkedAccount.providerId} />
                  <input type="hidden" name="accountId" value={linkedAccount.accountId} />
                  <Button type="submit" variant="destructive" size="sm" isLoading={isUnlinking}>
                     Unlink
                  </Button>
               </form>
            ) : null}
         </div>

         {unlinkState.status === "error" && unlinkState.message ? (
            <Alert tone="error" title="Could not unlink provider">
               {unlinkState.message}
            </Alert>
         ) : null}

         {unlinkState.status === "success" && unlinkState.message ? (
            <Alert tone="success" title="Provider unlinked">
               {unlinkState.message}
            </Alert>
         ) : null}
      </li>
   )
}
