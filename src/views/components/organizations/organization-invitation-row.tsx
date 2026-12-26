import { Link } from "@tanstack/react-router"
import { useState } from "react"
import { Check, Copy } from "lucide-react"
import type { OrganizationInvitationSummary } from "@models/organization"
import { formatShortCalendarDate } from "@viewmodels/mappers/date-format"
import { Badge, Button } from "@views/components/ui"

/**
 * Props accepted by the OrganizationInvitationRow component.
 */
export interface OrganizationInvitationRowProperties {
   readonly invitation: OrganizationInvitationSummary
}

/**
 * Renders a single workspace invitation row with status badges, expiration
 * date, and clipboard copy / direct open controls for pending invitations.
 */
export function OrganizationInvitationRow({ invitation }: OrganizationInvitationRowProperties) {
   const [isCopied, setIsCopied] = useState(false)

   const acceptHref = `/organizations/accept-invitation/${invitation.id}`
   const isPendingInvitation = invitation.status.toLowerCase() === "pending"

   async function handleCopyInvitationLink() {
      const fullInvitationUrl =
         typeof window !== "undefined" ? `${window.location.origin}${acceptHref}` : acceptHref

      try {
         await navigator.clipboard.writeText(fullInvitationUrl)
         setIsCopied(true)
         window.setTimeout(() => {
            setIsCopied(false)
         }, 2000)
      } catch {
         setIsCopied(false)
      }
   }

   return (
      <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline bg-surface p-4">
         <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
               <p className="text-sm font-medium text-ink-primary">{invitation.email}</p>
               <Badge variant="outline">{invitation.role}</Badge>
               <Badge variant={isPendingInvitation ? "warning" : "default"}>
                  {invitation.status}
               </Badge>
            </div>
            <p className="text-xs text-ink-muted">
               Expires {formatShortCalendarDate(invitation.expiresAt)}
            </p>
         </div>

         {isPendingInvitation ? (
            <div className="flex flex-wrap items-center gap-2">
               <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleCopyInvitationLink}
               >
                  {isCopied ? (
                     <>
                        <Check className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>Copied</span>
                     </>
                  ) : (
                     <>
                        <Copy className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>Copy link</span>
                     </>
                  )}
               </Button>

               <Link
                  to="/organizations/accept-invitation/$invitationId"
                  params={{ invitationId: invitation.id }}
                  className="inline-flex h-8 items-center justify-center rounded-lg border border-hairline-strong bg-canvas px-3 text-xs font-medium text-ink-primary transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
               >
                  Open link
               </Link>
            </div>
         ) : null}
      </li>
   )
}
