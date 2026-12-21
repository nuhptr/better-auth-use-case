"use client"

import { Building2 } from "lucide-react"
import type { OrganizationSummary } from "@models/organization.model"
import { OrganizationSwitchRow } from "@views/components/organizations/organization-switch-row"
import {
   Alert,
   Badge,
   Card,
   CardContent,
   CardDescription,
   CardHeader,
   CardTitle,
} from "@views/components/ui"

/**
 * Props accepted by the OrganizationSwitcherCard component.
 */
export interface OrganizationSwitcherCardProperties {
   readonly organizations: readonly OrganizationSummary[]
   readonly activeOrganization: OrganizationSummary | null
   readonly activeOrganizationId: string | null
}

/**
 * Renders the multi-tenant workspace switcher card displaying the currently
 * active organization context and all user organization memberships.
 */
export function OrganizationSwitcherCard({
   organizations,
   activeOrganization,
   activeOrganizationId,
}: OrganizationSwitcherCardProperties) {
   return (
      <Card>
         <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
               <div className="flex items-center gap-2">
                  <Building2 className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                  <CardTitle>Your workspaces</CardTitle>
               </div>
               <Badge variant="outline">
                  {organizations.length}{" "}
                  {organizations.length === 1 ? "organization" : "organizations"}
               </Badge>
            </div>
            <CardDescription>
               Switch your active multi-tenant organization context to scope team members,
               invitations, and workspace permissions.
            </CardDescription>
         </CardHeader>

         <CardContent className="space-y-4">
            {activeOrganization ? (
               <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline-strong bg-surface px-4 py-3">
                  <div className="space-y-0.5">
                     <p className="font-mono text-[11px] font-medium tracking-widest text-ink-muted uppercase">
                        Active workspace
                     </p>
                     <p className="text-sm font-semibold text-ink-primary">
                        {activeOrganization.name}{" "}
                        <span className="font-mono text-xs font-normal text-ink-secondary">
                           /{activeOrganization.slug}
                        </span>
                     </p>
                  </div>
                  <Badge variant="success">{activeOrganization.memberRole}</Badge>
               </div>
            ) : (
               <Alert tone="info" title="No active organization">
                  Create a workspace below or switch into an existing organization to manage members
                  and invitations.
               </Alert>
            )}

            {organizations.length > 0 ? (
               <ul className="space-y-3" aria-label="Organization memberships">
                  {organizations.map((organizationItem) => (
                     <OrganizationSwitchRow
                        key={organizationItem.id}
                        organization={organizationItem}
                        isActive={organizationItem.id === activeOrganizationId}
                     />
                  ))}
               </ul>
            ) : null}
         </CardContent>
      </Card>
   )
}
