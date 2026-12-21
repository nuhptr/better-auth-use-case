"use client"

import { Shield } from "lucide-react"
import { PERMISSION_CODES } from "@models/permission.model"
import {
   Alert,
   Card,
   CardContent,
   CardDescription,
   CardHeader,
   CardTitle,
} from "@views/components/ui"

/**
 * Fallback card rendered when the active user lacks `access-control:read`
 * permission to view workspace roles and user role assignments.
 */
export function AccessDirectoryRestrictedCard() {
   return (
      <Card>
         <CardHeader>
            <div className="flex items-center gap-2">
               <Shield className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
               <CardTitle>Roles &amp; user assignments</CardTitle>
            </div>
            <CardDescription>
               Workspace role definitions and user assignment directory.
            </CardDescription>
         </CardHeader>
         <CardContent>
            <Alert tone="info" title="Access control directory restricted">
               Viewing persisted access roles and workspace user assignments requires the{" "}
               <code className="font-mono text-xs">{PERMISSION_CODES.ACCESS_CONTROL_READ}</code>{" "}
               permission.
            </Alert>
         </CardContent>
      </Card>
   )
}
