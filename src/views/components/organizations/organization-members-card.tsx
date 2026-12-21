"use client"

import { Users } from "lucide-react"
import type { OrganizationMemberSummary } from "@models/organization.model"
import { formatShortCalendarDate } from "@viewmodels/mappers/date-format.mapper"
import {
   Badge,
   Card,
   CardContent,
   CardDescription,
   CardHeader,
   CardTitle,
} from "@views/components/ui"

/**
 * Props accepted by the OrganizationMembersCard component.
 */
export interface OrganizationMembersCardProperties {
   readonly organizationName: string
   readonly activeMembers: readonly OrganizationMemberSummary[]
}

/**
 * Renders the active member roster for the currently selected organization.
 */
export function OrganizationMembersCard({
   organizationName,
   activeMembers,
}: OrganizationMembersCardProperties) {
   return (
      <Card>
         <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
               <div className="flex items-center gap-2">
                  <Users className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                  <CardTitle>Members — {organizationName}</CardTitle>
               </div>
               <Badge variant="outline">
                  {activeMembers.length} {activeMembers.length === 1 ? "member" : "members"}
               </Badge>
            </div>
            <CardDescription>
               People with active membership in the currently selected organization.
            </CardDescription>
         </CardHeader>

         <CardContent>
            {activeMembers.length === 0 ? (
               <p className="text-sm text-ink-secondary">No members found in this organization.</p>
            ) : (
               <ul className="space-y-3" aria-label="Organization members">
                  {activeMembers.map((memberItem) => (
                     <li
                        key={memberItem.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline bg-surface p-4"
                     >
                        <div className="min-w-0 space-y-0.5">
                           <p className="text-sm font-medium text-ink-primary">
                              {memberItem.userName}
                           </p>
                           <p className="text-xs text-ink-secondary">{memberItem.userEmail}</p>
                        </div>

                        <div className="flex items-center gap-2.5">
                           <Badge variant="outline">{memberItem.role}</Badge>
                           <span className="text-xs text-ink-muted">
                              Joined {formatShortCalendarDate(memberItem.createdAt)}
                           </span>
                        </div>
                     </li>
                  ))}
               </ul>
            )}
         </CardContent>
      </Card>
   )
}
