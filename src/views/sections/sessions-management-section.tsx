"use client"

import { useActionState } from "react"
import { Laptop, LogOut, Monitor, ShieldAlert, Smartphone, Tablet } from "lucide-react"
import { INITIAL_AUTH_ACTION_STATE } from "@models/auth-forms.model"
import { PERMISSION_CODES, type PermissionCode } from "@models/permission.model"
import type { DeviceSessionItem } from "@models/session-management.model"
import {
   revokeOtherSessionsAction,
   revokeSingleSessionAction,
} from "@viewmodels/actions/session.actions"
import { PermissionGate } from "@views/components/access-control/permission-gate"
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
 * Props accepted by the SessionsManagementSection interactive view.
 */
export interface SessionsManagementSectionProperties {
   readonly sessions: readonly DeviceSessionItem[]
   readonly grantedPermissions: readonly PermissionCode[]
}

/**
 * Props accepted by the isolated SessionRowCard sub-component.
 */
interface SessionRowCardProperties {
   readonly sessionItem: DeviceSessionItem
   readonly canManageSessions: boolean
}

/**
 * Formats an ISO-8601 timestamp into a readable date and time label.
 */
function formatSessionTimestamp(isoTimestamp: string): string {
   const parsedDate = new Date(isoTimestamp)

   if (Number.isNaN(parsedDate.getTime())) {
      return isoTimestamp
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
 * Resolves a Lucide icon matching the parsed device form-factor label.
 */
function renderDeviceIcon(deviceLabel: string) {
   switch (deviceLabel.toLowerCase()) {
      case "mobile":
         return <Smartphone className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
      case "tablet":
         return <Tablet className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
      case "desktop":
         return <Monitor className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
      default:
         return <Laptop className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
   }
}

/**
 * Renders a single active device session row with its own isolated
 * `useActionState` revocation form so errors and confirmations remain scoped
 * to that specific session.
 */
function SessionRowCard({ sessionItem, canManageSessions }: SessionRowCardProperties) {
   const [revokeState, submitRevokeAction, isRevoking] = useActionState(
      revokeSingleSessionAction,
      INITIAL_AUTH_ACTION_STATE
   )

   return (
      <li className="space-y-3 rounded-xl border border-hairline bg-surface p-4">
         <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3">
               <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-hairline bg-canvas">
                  {renderDeviceIcon(sessionItem.deviceLabel)}
               </div>

               <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                     <p className="text-sm font-medium text-ink-primary">
                        {sessionItem.browserLabel} on {sessionItem.operatingSystemLabel}
                     </p>
                     <Badge variant="outline">{sessionItem.deviceLabel}</Badge>
                     {sessionItem.isCurrentSession ? (
                        <Badge variant="success">Current session</Badge>
                     ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                     <span>
                        IP:{" "}
                        <span className="font-mono text-ink-secondary">
                           {sessionItem.ipAddress}
                        </span>
                     </span>
                     <span>Signed in {formatSessionTimestamp(sessionItem.createdAt)}</span>
                     <span>Expires {formatSessionTimestamp(sessionItem.expiresAt)}</span>
                  </div>
               </div>
            </div>

            {!sessionItem.isCurrentSession && canManageSessions ? (
               <form action={submitRevokeAction} className="shrink-0">
                  <input type="hidden" name="sessionId" value={sessionItem.sessionId} />
                  <Button type="submit" variant="destructive" size="sm" isLoading={isRevoking}>
                     <LogOut className="size-3.5 shrink-0" aria-hidden="true" />
                     <span>Revoke</span>
                  </Button>
               </form>
            ) : null}
         </div>

         {revokeState.status === "error" && revokeState.message ? (
            <Alert tone="error" title="Could not revoke session">
               {revokeState.message}
            </Alert>
         ) : null}

         {revokeState.status === "success" && revokeState.message ? (
            <Alert tone="success" title="Session revoked">
               {revokeState.message}
            </Alert>
         ) : null}
      </li>
   )
}

/**
 * Minimalist active device and session management view allowing authenticated
 * users to inspect signed-in browsers, revoke individual remote sessions, or
 * sign out all other active devices in one action — gated by `sessions:manage`.
 */
export function SessionsManagementSection({
   sessions,
   grantedPermissions,
}: SessionsManagementSectionProperties) {
   const [bulkRevokeState, submitBulkRevokeAction, isBulkRevoking] = useActionState(
      revokeOtherSessionsAction,
      INITIAL_AUTH_ACTION_STATE
   )

   const canManageSessions = grantedPermissions.includes(PERMISSION_CODES.SESSIONS_MANAGE)
   const otherSessionsCount = sessions.filter((sessionItem) => !sessionItem.isCurrentSession).length

   return (
      <div className="space-y-6">
         <Card>
            <CardHeader>
               <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                     <div className="flex items-center gap-2">
                        <Monitor
                           className="size-4 shrink-0 text-ink-secondary"
                           aria-hidden="true"
                        />
                        <CardTitle>Active sessions</CardTitle>
                     </div>
                     <CardDescription>
                        Review every browser and device currently signed in to your account and
                        revoke access you no longer recognize.
                     </CardDescription>
                  </div>

                  <Badge variant="outline">
                     {sessions.length} {sessions.length === 1 ? "session" : "sessions"}
                  </Badge>
               </div>
            </CardHeader>

            <CardContent className="space-y-5">
               <PermissionGate
                  grantedPermissions={grantedPermissions}
                  requiredPermission={PERMISSION_CODES.SESSIONS_MANAGE}
                  fallback={
                     <Alert tone="info" title="Session revocation restricted">
                        Your current access permissions do not include{" "}
                        <code className="font-mono text-xs">
                           {PERMISSION_CODES.SESSIONS_MANAGE}
                        </code>
                        . You can inspect active sessions below, but revocation actions are
                        disabled.
                     </Alert>
                  }
               >
                  {otherSessionsCount > 0 ? (
                     <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-hairline bg-surface px-4 py-3">
                        <div className="flex items-start gap-2.5">
                           <ShieldAlert
                              className="mt-0.5 size-4 shrink-0 text-ink-secondary"
                              aria-hidden="true"
                           />
                           <p className="text-sm text-ink-secondary">
                              {otherSessionsCount} other active{" "}
                              {otherSessionsCount === 1 ? "session" : "sessions"} detected across
                              your devices.
                           </p>
                        </div>

                        <form action={submitBulkRevokeAction}>
                           <Button
                              type="submit"
                              variant="destructive"
                              size="sm"
                              isLoading={isBulkRevoking}
                           >
                              Revoke all other sessions
                           </Button>
                        </form>
                     </div>
                  ) : null}
               </PermissionGate>

               {bulkRevokeState.status === "success" && bulkRevokeState.message ? (
                  <Alert tone="success" title="Other sessions signed out">
                     {bulkRevokeState.message}
                  </Alert>
               ) : null}

               {bulkRevokeState.status === "error" && bulkRevokeState.message ? (
                  <Alert tone="error" title="Could not revoke other sessions">
                     {bulkRevokeState.message}
                  </Alert>
               ) : null}

               {sessions.length === 0 ? (
                  <p className="text-sm text-ink-secondary">
                     No active sessions were returned for your account.
                  </p>
               ) : (
                  <ul className="space-y-3" aria-label="Active device sessions">
                     {sessions.map((sessionItem) => (
                        <SessionRowCard
                           key={sessionItem.sessionId}
                           sessionItem={sessionItem}
                           canManageSessions={canManageSessions}
                        />
                     ))}
                  </ul>
               )}
            </CardContent>
         </Card>
      </div>
   )
}
