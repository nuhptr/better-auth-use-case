import { INITIAL_AUTH_ACTION_STATE } from "@models/auth-forms"
import type { OrganizationSummary } from "@models/organization"
import { setActiveOrganizationAction } from "@viewmodels/actions/organization"
import { useServerFormAction } from "@viewmodels/hooks/use-server-form-action"
import { formatShortCalendarDate } from "@viewmodels/mappers/date-format"
import { Alert, Badge, Button } from "@views/components/ui"

/**
 * Props accepted by the OrganizationSwitchRow component.
 */
export interface OrganizationSwitchRowProperties {
   readonly organization: OrganizationSummary
   readonly isActive: boolean
}

/**
 * Renders a single organization membership row with an isolated
 * `useServerFormAction` workspace-switcher form.
 */
export function OrganizationSwitchRow({ organization, isActive }: OrganizationSwitchRowProperties) {
   const [switchState, submitSwitchAction, isSwitching] = useServerFormAction(
      setActiveOrganizationAction,
      INITIAL_AUTH_ACTION_STATE
   )

   return (
      <li className="space-y-3 rounded-xl border border-hairline bg-surface p-4">
         <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 space-y-1">
               <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-ink-primary">{organization.name}</p>
                  <Badge variant="outline" className="font-mono">
                     /{organization.slug}
                  </Badge>
                  <Badge variant="default">{organization.memberRole}</Badge>
                  {isActive ? <Badge variant="success">Active</Badge> : null}
               </div>
               <p className="text-xs text-ink-muted">
                  Created {formatShortCalendarDate(organization.createdAt)}
               </p>
            </div>

            {!isActive ? (
               <form action={submitSwitchAction} className="shrink-0">
                  <input type="hidden" name="organizationId" value={organization.id} />
                  <Button type="submit" variant="secondary" size="sm" isLoading={isSwitching}>
                     Switch workspace
                  </Button>
               </form>
            ) : null}
         </div>

         {switchState.status === "error" && switchState.message ? (
            <Alert tone="error" title="Could not switch workspace">
               {switchState.message}
            </Alert>
         ) : null}

         {switchState.status === "success" && switchState.message ? (
            <Alert tone="success" title="Workspace switched">
               {switchState.message}
            </Alert>
         ) : null}
      </li>
   )
}
