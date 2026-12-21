"use client"

import Link from "next/link"
import { useActionState, useState } from "react"
import { Building2, Check, Copy, MailPlus, Plus, Users } from "lucide-react"
import { INITIAL_AUTH_ACTION_STATE } from "@models/auth-forms.model"
import type { OrganizationSummary, OrganizationWorkspaceSnapshot } from "@models/organization.model"
import { PERMISSION_CODES, type PermissionCode } from "@models/permission.model"
import {
   createOrganizationAction,
   inviteOrganizationMemberAction,
   setActiveOrganizationAction,
} from "@viewmodels/actions/organization.actions"
import { PermissionGate } from "@views/components/permission-gate"
import {
   Alert,
   Badge,
   Button,
   Card,
   CardContent,
   CardDescription,
   CardHeader,
   CardTitle,
   FieldError,
   Input,
   Label,
} from "@views/components/ui"

/**
 * Props accepted by the OrganizationsSection multi-tenant workspace view.
 */
export interface OrganizationsSectionProperties {
   readonly workspaceSnapshot: OrganizationWorkspaceSnapshot
   readonly grantedPermissions: readonly PermissionCode[]
}

/**
 * Props accepted by the isolated OrganizationSwitchRow sub-component.
 */
interface OrganizationSwitchRowProperties {
   readonly organization: OrganizationSummary
   readonly isActive: boolean
}

/**
 * Converts a human-readable organization name into a lowercase URL-safe slug.
 */
function buildSlugFromName(rawOrganizationName: string): string {
   return rawOrganizationName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60)
}

/**
 * Formats an ISO timestamp string into a concise human-readable calendar date.
 */
function formatOrganizationDate(isoDateString: string): string {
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
 * Renders a single organization membership row with an isolated
 * `useActionState` workspace-switcher form.
 */
function OrganizationSwitchRow({ organization, isActive }: OrganizationSwitchRowProperties) {
   const [switchState, submitSwitchAction, isSwitching] = useActionState(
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
                  Created {formatOrganizationDate(organization.createdAt)}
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

/**
 * Minimalist multi-tenant organizations management view displaying the user's
 * organization switcher, workspace creation form, active member roster,
 * pending invitations with shareable accept links, and PBAC-gated member
 * invitation controls.
 */
export function OrganizationsSection({
   workspaceSnapshot,
   grantedPermissions,
}: OrganizationsSectionProperties) {
   const [createState, submitCreateAction, isCreating] = useActionState(
      createOrganizationAction,
      INITIAL_AUTH_ACTION_STATE
   )
   const [inviteState, submitInviteAction, isInviting] = useActionState(
      inviteOrganizationMemberAction,
      INITIAL_AUTH_ACTION_STATE
   )

   const [organizationNameInput, setOrganizationNameInput] = useState("")
   const [organizationSlugInput, setOrganizationSlugInput] = useState("")
   const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false)
   const [copiedInvitationId, setCopiedInvitationId] = useState<string | null>(null)

   const activeOrganization =
      workspaceSnapshot.organizations.find(
         (organizationItem) => organizationItem.id === workspaceSnapshot.activeOrganizationId
      ) ?? null

   const createNameError = createState.fieldErrors?.name
   const createSlugError = createState.fieldErrors?.slug
   const inviteEmailError = inviteState.fieldErrors?.email
   const inviteRoleError = inviteState.fieldErrors?.role

   function handleOrganizationNameChange(nextName: string) {
      setOrganizationNameInput(nextName)
      if (!isSlugManuallyEdited) {
         setOrganizationSlugInput(buildSlugFromName(nextName))
      }
   }

   function handleOrganizationSlugChange(nextSlug: string) {
      setIsSlugManuallyEdited(nextSlug.trim().length > 0)
      setOrganizationSlugInput(nextSlug)
   }

   async function handleCopyInvitationLink(invitationId: string) {
      const relativeAcceptPath = `/organizations/accept-invitation/${invitationId}`
      const fullInvitationUrl =
         typeof window !== "undefined"
            ? `${window.location.origin}${relativeAcceptPath}`
            : relativeAcceptPath

      try {
         await navigator.clipboard.writeText(fullInvitationUrl)
         setCopiedInvitationId(invitationId)
         window.setTimeout(() => {
            setCopiedInvitationId((currentId) => (currentId === invitationId ? null : currentId))
         }, 2000)
      } catch {
         setCopiedInvitationId(null)
      }
   }

   return (
      <div className="space-y-6">
         <Card>
            <CardHeader>
               <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                     <Building2 className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                     <CardTitle>Your workspaces</CardTitle>
                  </div>
                  <Badge variant="outline">
                     {workspaceSnapshot.organizations.length}{" "}
                     {workspaceSnapshot.organizations.length === 1
                        ? "organization"
                        : "organizations"}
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
                     Create a workspace below or switch into an existing organization to manage
                     members and invitations.
                  </Alert>
               )}

               {workspaceSnapshot.organizations.length > 0 ? (
                  <ul className="space-y-3" aria-label="Organization memberships">
                     {workspaceSnapshot.organizations.map((organizationItem) => (
                        <OrganizationSwitchRow
                           key={organizationItem.id}
                           organization={organizationItem}
                           isActive={organizationItem.id === workspaceSnapshot.activeOrganizationId}
                        />
                     ))}
                  </ul>
               ) : null}
            </CardContent>
         </Card>

         <PermissionGate
            grantedPermissions={grantedPermissions}
            requiredPermission={PERMISSION_CODES.ORGANIZATION_CREATE}
            fallback={
               <Card>
                  <CardHeader>
                     <div className="flex items-center gap-2">
                        <Plus className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                        <CardTitle>Create organization</CardTitle>
                     </div>
                  </CardHeader>
                  <CardContent>
                     <Alert tone="info" title="Workspace creation restricted">
                        Your current access permissions do not include{" "}
                        <code className="font-mono text-xs">
                           {PERMISSION_CODES.ORGANIZATION_CREATE}
                        </code>
                        .
                     </Alert>
                  </CardContent>
               </Card>
            }
         >
            <Card>
               <CardHeader>
                  <div className="flex items-center gap-2">
                     <Plus className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                     <CardTitle>Create organization</CardTitle>
                  </div>
                  <CardDescription>
                     Provision a new isolated multi-tenant workspace with a unique URL slug.
                  </CardDescription>
               </CardHeader>

               <CardContent>
                  <form action={submitCreateAction} className="space-y-5">
                     {createState.status === "success" && createState.message ? (
                        <Alert tone="success" title="Organization created">
                           {createState.message}
                        </Alert>
                     ) : null}

                     {createState.status === "error" && createState.message ? (
                        <Alert tone="error" title="Could not create organization">
                           {createState.message}
                        </Alert>
                     ) : null}

                     <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                           <Label htmlFor="org-create-name" isRequired>
                              Organization name
                           </Label>
                           <Input
                              id="org-create-name"
                              name="name"
                              type="text"
                              placeholder="Acme Engineering"
                              value={organizationNameInput}
                              onChange={(changeEvent) =>
                                 handleOrganizationNameChange(changeEvent.target.value)
                              }
                              required
                              disabled={isCreating}
                              hasError={Boolean(createNameError)}
                              aria-describedby={
                                 createNameError ? "org-create-name-error" : undefined
                              }
                           />
                           <FieldError id="org-create-name-error" errorMessage={createNameError} />
                        </div>

                        <div className="space-y-1.5">
                           <Label htmlFor="org-create-slug" isRequired>
                              Workspace slug
                           </Label>
                           <Input
                              id="org-create-slug"
                              name="slug"
                              type="text"
                              placeholder="acme-engineering"
                              value={organizationSlugInput}
                              onChange={(changeEvent) =>
                                 handleOrganizationSlugChange(changeEvent.target.value)
                              }
                              required
                              disabled={isCreating}
                              hasError={Boolean(createSlugError)}
                              aria-describedby={
                                 createSlugError ? "org-create-slug-error" : undefined
                              }
                           />
                           <FieldError id="org-create-slug-error" errorMessage={createSlugError} />
                        </div>
                     </div>

                     <div className="flex justify-end">
                        <Button type="submit" isLoading={isCreating}>
                           Create workspace
                        </Button>
                     </div>
                  </form>
               </CardContent>
            </Card>
         </PermissionGate>

         {activeOrganization ? (
            <>
               <Card>
                  <CardHeader>
                     <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                           <Users
                              className="size-4 shrink-0 text-ink-secondary"
                              aria-hidden="true"
                           />
                           <CardTitle>Members — {activeOrganization.name}</CardTitle>
                        </div>
                        <Badge variant="outline">
                           {workspaceSnapshot.activeMembers.length}{" "}
                           {workspaceSnapshot.activeMembers.length === 1 ? "member" : "members"}
                        </Badge>
                     </div>
                     <CardDescription>
                        People with active membership in the currently selected organization.
                     </CardDescription>
                  </CardHeader>

                  <CardContent>
                     {workspaceSnapshot.activeMembers.length === 0 ? (
                        <p className="text-sm text-ink-secondary">
                           No members found in this organization.
                        </p>
                     ) : (
                        <ul className="space-y-3" aria-label="Organization members">
                           {workspaceSnapshot.activeMembers.map((memberItem) => (
                              <li
                                 key={memberItem.id}
                                 className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline bg-surface p-4"
                              >
                                 <div className="min-w-0 space-y-0.5">
                                    <p className="text-sm font-medium text-ink-primary">
                                       {memberItem.userName}
                                    </p>
                                    <p className="text-xs text-ink-secondary">
                                       {memberItem.userEmail}
                                    </p>
                                 </div>

                                 <div className="flex items-center gap-2.5">
                                    <Badge variant="outline">{memberItem.role}</Badge>
                                    <span className="text-xs text-ink-muted">
                                       Joined {formatOrganizationDate(memberItem.createdAt)}
                                    </span>
                                 </div>
                              </li>
                           ))}
                        </ul>
                     )}
                  </CardContent>
               </Card>

               <Card>
                  <CardHeader>
                     <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                           <MailPlus
                              className="size-4 shrink-0 text-ink-secondary"
                              aria-hidden="true"
                           />
                           <CardTitle>Invitations</CardTitle>
                        </div>
                        <PermissionGate
                           grantedPermissions={grantedPermissions}
                           requiredPermission={PERMISSION_CODES.ORGANIZATION_MEMBERS_INVITE}
                        >
                           <Badge variant="outline">
                              {workspaceSnapshot.activeInvitations.length} total
                           </Badge>
                        </PermissionGate>
                     </div>
                     <CardDescription>
                        Invite teammates to join {activeOrganization.name} or share pending
                        invitation acceptance links directly.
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
                        <form action={submitInviteAction} className="space-y-4">
                           <input
                              type="hidden"
                              name="organizationId"
                              value={activeOrganization.id}
                           />

                           {inviteState.status === "success" && inviteState.message ? (
                              <Alert tone="success" title="Invitation sent">
                                 {inviteState.message}
                              </Alert>
                           ) : null}

                           {inviteState.status === "error" && inviteState.message ? (
                              <Alert tone="error" title="Could not send invitation">
                                 {inviteState.message}
                              </Alert>
                           ) : null}

                           <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                              <div className="space-y-1.5 sm:col-span-2">
                                 <Label htmlFor="org-invite-email" isRequired>
                                    Teammate email
                                 </Label>
                                 <Input
                                    id="org-invite-email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="teammate@example.com"
                                    required
                                    disabled={isInviting}
                                    hasError={Boolean(inviteEmailError)}
                                    aria-describedby={
                                       inviteEmailError ? "org-invite-email-error" : undefined
                                    }
                                 />
                                 <FieldError
                                    id="org-invite-email-error"
                                    errorMessage={inviteEmailError}
                                 />
                              </div>

                              <div className="space-y-1.5">
                                 <Label htmlFor="org-invite-role" isRequired>
                                    Role
                                 </Label>
                                 <select
                                    id="org-invite-role"
                                    name="role"
                                    defaultValue="member"
                                    disabled={isInviting}
                                    aria-invalid={Boolean(inviteRoleError) || undefined}
                                    aria-describedby={
                                       inviteRoleError ? "org-invite-role-error" : undefined
                                    }
                                    className="flex h-10 w-full rounded-xl border border-hairline-strong bg-surface-elevated px-3.5 text-sm text-ink-primary transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:opacity-50"
                                 >
                                    <option value="member">Member</option>
                                    <option value="admin">Admin</option>
                                 </select>
                                 <FieldError
                                    id="org-invite-role-error"
                                    errorMessage={inviteRoleError}
                                 />
                              </div>
                           </div>

                           <div className="flex justify-end">
                              <Button type="submit" isLoading={isInviting}>
                                 Send invitation
                              </Button>
                           </div>
                        </form>

                        <div className="border-t border-hairline pt-5">
                           {workspaceSnapshot.activeInvitations.length === 0 ? (
                              <p className="text-sm text-ink-secondary">
                                 No invitations have been sent for this workspace yet.
                              </p>
                           ) : (
                              <ul className="space-y-3" aria-label="Workspace invitations">
                                 {workspaceSnapshot.activeInvitations.map((invitationItem) => {
                                    const acceptHref = `/organizations/accept-invitation/${invitationItem.id}`
                                    const isPendingInvitation =
                                       invitationItem.status.toLowerCase() === "pending"
                                    const isCopied = copiedInvitationId === invitationItem.id

                                    return (
                                       <li
                                          key={invitationItem.id}
                                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline bg-surface p-4"
                                       >
                                          <div className="min-w-0 space-y-1">
                                             <div className="flex flex-wrap items-center gap-2">
                                                <p className="text-sm font-medium text-ink-primary">
                                                   {invitationItem.email}
                                                </p>
                                                <Badge variant="outline">
                                                   {invitationItem.role}
                                                </Badge>
                                                <Badge
                                                   variant={
                                                      isPendingInvitation ? "warning" : "default"
                                                   }
                                                >
                                                   {invitationItem.status}
                                                </Badge>
                                             </div>
                                             <p className="text-xs text-ink-muted">
                                                Expires{" "}
                                                {formatOrganizationDate(invitationItem.expiresAt)}
                                             </p>
                                          </div>

                                          {isPendingInvitation ? (
                                             <div className="flex flex-wrap items-center gap-2">
                                                <Button
                                                   type="button"
                                                   variant="secondary"
                                                   size="sm"
                                                   onClick={() =>
                                                      handleCopyInvitationLink(invitationItem.id)
                                                   }
                                                >
                                                   {isCopied ? (
                                                      <>
                                                         <Check
                                                            className="size-3.5 shrink-0"
                                                            aria-hidden="true"
                                                         />
                                                         <span>Copied</span>
                                                      </>
                                                   ) : (
                                                      <>
                                                         <Copy
                                                            className="size-3.5 shrink-0"
                                                            aria-hidden="true"
                                                         />
                                                         <span>Copy link</span>
                                                      </>
                                                   )}
                                                </Button>

                                                <Link
                                                   href={acceptHref}
                                                   className="inline-flex h-8 items-center justify-center rounded-lg border border-hairline-strong bg-canvas px-3 text-xs font-medium text-ink-primary transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                                                >
                                                   Open link
                                                </Link>
                                             </div>
                                          ) : null}
                                       </li>
                                    )
                                 })}
                              </ul>
                           )}
                        </div>
                     </PermissionGate>
                  </CardContent>
               </Card>
            </>
         ) : null}
      </div>
   )
}
