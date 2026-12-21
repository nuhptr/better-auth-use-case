"use client"

import { MailPlus } from "lucide-react"
import type { OrganizationInvitationSummary, OrganizationSummary } from "@models/organization.model"
import { PERMISSION_CODES, type PermissionCode } from "@models/permission.model"
import { OrganizationInvitationRow } from "@views/components/organizations/organization-invitation-row"
import { OrganizationInviteForm } from "@views/components/organizations/organization-invite-form"
import { PermissionGate } from "@views/components/access-control/permission-gate"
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
 * Props accepted by the OrganizationInvitationsCard component.
 */
export interface OrganizationInvitationsCardProperties {
   readonly activeOrganization: OrganizationSummary
   readonly activeInvitations: readonly OrganizationInvitationSummary[]
   readonly grantedPermissions: readonly PermissionCode[]
}

/**
 * Renders the PBAC-gated workspace invitations card containing the teammate
 * invitation form and list of sent invitations with shareable accept links.
 */
export function OrganizationInvitationsCard({
   activeOrganization,
   activeInvitations,
   grantedPermissions,
}: OrganizationInvitationsCardProperties) {
   return (
      <Card>
         <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
               <div className="flex items-center gap-2">
                  <MailPlus className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                  <CardTitle>Invitations</CardTitle>
               </div>
               <PermissionGate
                  grantedPermissions={grantedPermissions}
                  requiredPermission={PERMISSION_CODES.ORGANIZATION_MEMBERS_INVITE}
               >
                  <Badge variant="outline">{activeInvitations.length} total</Badge>
               </PermissionGate>
            </div>
            <CardDescription>
               Invite teammates to join {activeOrganization.name} or share pending invitation
               acceptance links directly.
            </CardDescription>
         </CardHeader>

         <CardContent className="space-y-6">
            <PermissionGate
               grantedPermissions={grantedPermissions}
               requiredPermission={PERMISSION_CODES.ORGANIZATION_MEMBERS_INVITE}
               fallback={
                  <Alert tone="info" title="Member invitations restricted">
                     Your permissions for this workspace do not include{" "}
                     <code className="font-mono text-xs">
                        {PERMISSION_CODES.ORGANIZATION_MEMBERS_INVITE}
                     </code>
                     .
                  </Alert>
               }
            >
               <OrganizationInviteForm organizationId={activeOrganization.id} />

               <div className="border-t border-hairline pt-5">
                  {activeInvitations.length === 0 ? (
                     <p className="text-sm text-ink-secondary">
                        No invitations have been sent for this workspace yet.
                     </p>
                  ) : (
                     <ul className="space-y-3" aria-label="Workspace invitations">
                        {activeInvitations.map((invitationItem) => (
                           <OrganizationInvitationRow
                              key={invitationItem.id}
                              invitation={invitationItem}
                           />
                        ))}
                     </ul>
                  )}
               </div>
            </PermissionGate>
         </CardContent>
      </Card>
   )
}
