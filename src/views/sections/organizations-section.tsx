"use client"

import type { OrganizationWorkspaceSnapshot } from "@models/organization.model"
import type { PermissionCode } from "@models/permission.model"
import { OrganizationCreateCard } from "@views/components/organizations/organization-create-card"
import { OrganizationInvitationsCard } from "@views/components/organizations/organization-invitations-card"
import { OrganizationMembersCard } from "@views/components/organizations/organization-members-card"
import { OrganizationSwitcherCard } from "@views/components/organizations/organization-switcher-card"

/**
 * Props accepted by the OrganizationsSection multi-tenant workspace view.
 */
export interface OrganizationsSectionProperties {
   readonly workspaceSnapshot: OrganizationWorkspaceSnapshot
   readonly grantedPermissions: readonly PermissionCode[]
}

/**
 * Minimalist multi-tenant organizations orchestrator composing the workspace
 * switcher, creation form, active member roster, and PBAC-gated invitations card.
 */
export function OrganizationsSection({
   workspaceSnapshot,
   grantedPermissions,
}: OrganizationsSectionProperties) {
   const activeOrganization =
      workspaceSnapshot.organizations.find(
         (organizationItem) => organizationItem.id === workspaceSnapshot.activeOrganizationId
      ) ?? null

   return (
      <div className="space-y-6">
         <OrganizationSwitcherCard
            organizations={workspaceSnapshot.organizations}
            activeOrganization={activeOrganization}
            activeOrganizationId={workspaceSnapshot.activeOrganizationId}
         />

         <OrganizationCreateCard grantedPermissions={grantedPermissions} />

         {activeOrganization ? (
            <>
               <OrganizationMembersCard
                  organizationName={activeOrganization.name}
                  activeMembers={workspaceSnapshot.activeMembers}
               />

               <OrganizationInvitationsCard
                  activeOrganization={activeOrganization}
                  activeInvitations={workspaceSnapshot.activeInvitations}
                  grantedPermissions={grantedPermissions}
               />
            </>
         ) : null}
      </div>
   )
}
