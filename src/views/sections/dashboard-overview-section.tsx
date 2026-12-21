import Link from "next/link"
import { ArrowUpRight, Building2, KeyRound, LogOut, ShieldCheck, UserCog } from "lucide-react"
import type { AuthSessionSnapshot } from "@models/auth.model"
import { signOutAction } from "@viewmodels/actions/auth.actions"
import {
   Badge,
   Button,
   Card,
   CardContent,
   CardDescription,
   CardFooter,
   CardHeader,
   CardTitle,
   Separator,
} from "@views/components/ui"

/**
 * Quick navigation link descriptor rendered in the protected dashboard overview.
 */
export interface DashboardQuickLinkItem {
   readonly href: string
   readonly title: string
   readonly description: string
   readonly icon: "settings" | "sessions" | "organizations" | "access-control"
}

/**
 * Props accepted by the minimalist DashboardOverviewSection presentation view.
 */
export interface DashboardOverviewSectionProperties {
   readonly sessionSnapshot: AuthSessionSnapshot
   readonly grantedPermissions: readonly string[]
}

const DASHBOARD_QUICK_LINKS: readonly DashboardQuickLinkItem[] = [
   {
      href: "/settings",
      title: "Account settings",
      description: "Manage profile details, linked providers, and security controls.",
      icon: "settings",
   },
   {
      href: "/settings/sessions",
      title: "Active sessions",
      description: "Inspect signed-in devices and revoke unfamiliar sessions.",
      icon: "sessions",
   },
   {
      href: "/organizations",
      title: "Organizations",
      description: "Switch workspaces, manage members, and send invitations.",
      icon: "organizations",
   },
   {
      href: "/admin/access-control",
      title: "Access control",
      description: "Review granular permission assignments and role policies.",
      icon: "access-control",
   },
]

/**
 * Resolves the minimalist icon for a dashboard quick link card.
 */
function renderQuickLinkIcon(iconName: DashboardQuickLinkItem["icon"]) {
   switch (iconName) {
      case "settings":
         return <UserCog className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
      case "sessions":
         return <KeyRound className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
      case "organizations":
         return <Building2 className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
      case "access-control":
         return <ShieldCheck className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
   }
}

/**
 * Protected minimalist dashboard overview presenting the authenticated user's
 * identity card, email verification status, granted PBAC permissions, quick
 * workspace links, and an accessible Sign Out action.
 */
export function DashboardOverviewSection({
   sessionSnapshot,
   grantedPermissions,
}: DashboardOverviewSectionProperties) {
   const { user, session } = sessionSnapshot
   const displayName = user.name?.trim() || "Authenticated member"
   const formattedExpiry = session.expiresAt.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
   })

   return (
      <div className="space-y-8">
         <section aria-labelledby="dashboard-heading" className="space-y-2">
            <p className="text-xs font-medium tracking-wider text-ink-muted uppercase">Workspace</p>
            <div className="flex flex-wrap items-center justify-between gap-4">
               <div className="space-y-1">
                  <h1
                     id="dashboard-heading"
                     className="text-2xl font-semibold tracking-tight text-ink-primary"
                  >
                     Welcome back, {displayName}
                  </h1>
                  <p className="text-sm text-ink-secondary">
                     Your Better Auth session is active and verified against the application guard.
                  </p>
               </div>

               <form action={signOutAction}>
                  <Button type="submit" variant="secondary" size="sm">
                     <LogOut className="size-3.5 shrink-0" aria-hidden="true" />
                     <span>Sign out</span>
                  </Button>
               </form>
            </div>
         </section>

         <Card>
            <CardHeader>
               <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                     <CardTitle>{displayName}</CardTitle>
                     <CardDescription>{user.email}</CardDescription>
                  </div>

                  <Badge variant={user.emailVerified ? "success" : "warning"}>
                     {user.emailVerified ? "Email verified" : "Verification pending"}
                  </Badge>
               </div>
            </CardHeader>

            <CardContent className="space-y-5">
               <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                  <div className="rounded-xl border border-hairline bg-surface p-3.5">
                     <dt className="text-xs font-medium text-ink-muted">User identifier</dt>
                     <dd className="mt-1 truncate font-mono text-xs text-ink-primary">{user.id}</dd>
                  </div>

                  <div className="rounded-xl border border-hairline bg-surface p-3.5">
                     <dt className="text-xs font-medium text-ink-muted">Session expires</dt>
                     <dd className="mt-1 text-xs font-medium text-ink-primary">
                        {formattedExpiry}
                     </dd>
                  </div>
               </dl>

               <Separator />

               <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                     <h3 className="text-xs font-medium tracking-wide text-ink-muted uppercase">
                        Granted permissions
                     </h3>
                     <span className="text-xs text-ink-muted">
                        {grantedPermissions.length} active
                     </span>
                  </div>

                  {grantedPermissions.length > 0 ? (
                     <ul className="flex flex-wrap gap-1.5" aria-label="Granted permission codes">
                        {grantedPermissions.map((permissionCode) => (
                           <li key={permissionCode}>
                              <Badge variant="outline" className="font-mono text-[11px]">
                                 {permissionCode}
                              </Badge>
                           </li>
                        ))}
                     </ul>
                  ) : (
                     <p className="text-sm text-ink-secondary">
                        No granular permissions are assigned to this account yet.
                     </p>
                  )}
               </div>
            </CardContent>

            {!user.emailVerified ? (
               <CardFooter>
                  <p className="text-xs text-ink-secondary">
                     Verify your email address to unlock full account recovery.
                  </p>
                  <Link
                     href={`/auth/verify-email?email=${encodeURIComponent(user.email)}`}
                     className="rounded-md text-xs font-medium text-ink-primary underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                     Verify email
                  </Link>
               </CardFooter>
            ) : null}
         </Card>

         <section aria-labelledby="quick-links-heading" className="space-y-3">
            <h2
               id="quick-links-heading"
               className="text-xs font-medium tracking-wide text-ink-muted uppercase"
            >
               Quick navigation
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
               {DASHBOARD_QUICK_LINKS.map((quickLinkItem) => (
                  <Link
                     key={quickLinkItem.href}
                     href={quickLinkItem.href}
                     className="group flex items-start justify-between gap-3 rounded-2xl border border-hairline bg-surface-elevated p-4 transition-colors hover:border-hairline-strong hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                     <div className="space-y-1">
                        <div className="flex items-center gap-2">
                           {renderQuickLinkIcon(quickLinkItem.icon)}
                           <span className="text-sm font-medium text-ink-primary">
                              {quickLinkItem.title}
                           </span>
                        </div>
                        <p className="text-xs leading-relaxed text-ink-secondary">
                           {quickLinkItem.description}
                        </p>
                     </div>

                     <ArrowUpRight
                        className="mt-0.5 size-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink-primary"
                        aria-hidden="true"
                     />
                  </Link>
               ))}
            </div>
         </section>
      </div>
   )
}
