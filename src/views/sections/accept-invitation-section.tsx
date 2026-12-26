import { Link } from "@tanstack/react-router"
import { ArrowRight, Building2, CheckCircle2 } from "lucide-react"
import { INITIAL_AUTH_ACTION_STATE } from "@models/auth-forms"
import type { OrganizationInvitationSummary } from "@models/organization"
import { acceptOrganizationInvitationAction } from "@viewmodels/actions/organization"
import { useServerFormAction } from "@viewmodels/hooks/use-server-form-action"
import {
   Alert,
   Badge,
   Button,
   Card,
   CardContent,
   CardDescription,
   CardHeader,
   CardTitle,
} from "@views/components/ui"

/**
 * Props accepted by the AcceptInvitationSection view.
 */
export interface AcceptInvitationSectionProperties {
   readonly invitation: OrganizationInvitationSummary | null
}

/**
 * Formats an ISO timestamp string into a concise human-readable calendar date
 * and time for invitation expiration notices.
 */
function formatExpirationTimestamp(isoDateString: string): string {
   const parsedDate = new Date(isoDateString)

   if (Number.isNaN(parsedDate.getTime())) {
      return isoDateString
   }

   return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
   }).format(parsedDate)
}

/**
 * Minimalist invitation acceptance view validating invitation availability and
 * status, displaying organization metadata, and invoking
 * `acceptOrganizationInvitationAction` via `useServerFormAction`.
 */
export function AcceptInvitationSection({ invitation }: AcceptInvitationSectionProperties) {
   const [acceptState, submitAcceptAction, isAccepting] = useServerFormAction(
      acceptOrganizationInvitationAction,
      INITIAL_AUTH_ACTION_STATE
   )

   const isInvitationPending = invitation !== null && invitation.status.toLowerCase() === "pending"
   const isInvitationExpired = invitation !== null && Date.parse(invitation.expiresAt) <= Date.now()

   if (!invitation || !isInvitationPending || isInvitationExpired) {
      return (
         <Card>
            <CardHeader>
               <div className="flex items-center gap-2">
                  <Building2 className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                  <CardTitle>Organization invitation</CardTitle>
               </div>
               <CardDescription>
                  This workspace invitation cannot be accepted because it is missing, expired, or
                  already processed.
               </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
               <Alert
                  tone="error"
                  title={isInvitationExpired ? "Invitation expired" : "Invitation unavailable"}
               >
                  {!invitation
                     ? "We could not locate an organization invitation matching this link."
                     : isInvitationExpired
                       ? `This invitation for ${invitation.organizationName} expired on ${formatExpirationTimestamp(invitation.expiresAt)} and can no longer be accepted.`
                       : `This invitation for ${invitation.organizationName} is currently marked as "${invitation.status}" and can no longer be accepted.`}
               </Alert>

               <div className="flex justify-end">
                  <Link
                     to="/organizations"
                     className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-hairline-strong bg-surface-elevated px-4 text-sm font-medium text-ink-primary transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                     <span>Back to organizations</span>
                     <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                  </Link>
               </div>
            </CardContent>
         </Card>
      )
   }

   return (
      <Card>
         <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
               <div className="flex items-center gap-2">
                  <Building2 className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                  <CardTitle>Join {invitation.organizationName}</CardTitle>
               </div>
               <Badge variant="outline">{invitation.role}</Badge>
            </div>
            <CardDescription>
               Review the workspace invitation details below and accept to join the organization.
            </CardDescription>
         </CardHeader>

         <CardContent className="space-y-5">
            <dl className="grid grid-cols-1 gap-3 rounded-xl border border-hairline bg-surface p-4 text-sm sm:grid-cols-2">
               <div className="space-y-0.5">
                  <dt className="text-xs font-medium text-ink-muted">Organization</dt>
                  <dd className="font-medium text-ink-primary">{invitation.organizationName}</dd>
               </div>
               <div className="space-y-0.5">
                  <dt className="text-xs font-medium text-ink-muted">Invited email</dt>
                  <dd className="font-medium text-ink-primary">{invitation.email}</dd>
               </div>
               <div className="space-y-0.5">
                  <dt className="text-xs font-medium text-ink-muted">Assigned role</dt>
                  <dd className="font-medium text-ink-primary">{invitation.role}</dd>
               </div>
               <div className="space-y-0.5">
                  <dt className="text-xs font-medium text-ink-muted">Expires</dt>
                  <dd className="text-ink-secondary">
                     {formatExpirationTimestamp(invitation.expiresAt)}
                  </dd>
               </div>
            </dl>

            {acceptState.status === "error" && acceptState.message ? (
               <Alert tone="error" title="Could not accept invitation">
                  {acceptState.message}
               </Alert>
            ) : null}

            {acceptState.status === "success" && acceptState.message ? (
               <div className="space-y-4">
                  <Alert tone="success" title="Invitation accepted">
                     {acceptState.message}
                  </Alert>

                  <div className="flex justify-end">
                     <Link
                        to="/organizations"
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-accent bg-accent px-4 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                     >
                        <span>Open organizations</span>
                        <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                     </Link>
                  </div>
               </div>
            ) : (
               <form
                  action={submitAcceptAction}
                  className="flex flex-wrap items-center justify-between gap-3"
               >
                  <input type="hidden" name="invitationId" value={invitation.id} />

                  <Link
                     to="/organizations"
                     className="inline-flex h-10 items-center justify-center rounded-xl border border-transparent px-4 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                     Cancel
                  </Link>

                  <Button type="submit" isLoading={isAccepting}>
                     <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                     <span>Accept invitation</span>
                  </Button>
               </form>
            )}
         </CardContent>
      </Card>
   )
}
