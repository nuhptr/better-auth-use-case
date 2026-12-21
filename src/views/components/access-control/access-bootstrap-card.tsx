"use client"

import { useActionState } from "react"
import { Shield } from "lucide-react"
import { INITIAL_AUTH_ACTION_STATE } from "@models/auth-forms.model"
import { seedDefaultAccessRolesAction } from "@viewmodels/actions/access-control.actions"
import {
   Alert,
   Button,
   Card,
   CardContent,
   CardDescription,
   CardHeader,
   CardTitle,
} from "@views/components/ui"

/**
 * Renders the one-time PBAC bootstrap card shown when no access roles have
 * been seeded yet and the signed-in user is authorized to initialize them.
 */
export function AccessBootstrapCard() {
   const [seedState, submitSeedAction, isSeedingRoles] = useActionState(
      seedDefaultAccessRolesAction,
      INITIAL_AUTH_ACTION_STATE
   )

   return (
      <Card>
         <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
               <div className="flex items-center gap-2">
                  <Shield className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                  <CardTitle>Initialize access control</CardTitle>
               </div>

               <form action={submitSeedAction}>
                  <Button type="submit" variant="secondary" size="sm" isLoading={isSeedingRoles}>
                     Seed starter roles
                  </Button>
               </form>
            </div>
            <CardDescription>
               No PBAC role assignments exist in this workspace yet. Run the one-time bootstrap to
               seed starter roles and assign the initial administrator role.
            </CardDescription>
         </CardHeader>

         <CardContent className="space-y-4">
            {seedState.status === "success" && seedState.message ? (
               <Alert tone="success" title="Starter roles ready">
                  {seedState.message}
               </Alert>
            ) : null}

            {seedState.status === "error" && seedState.message ? (
               <Alert tone="error" title="Could not seed roles">
                  {seedState.message}
               </Alert>
            ) : null}
         </CardContent>
      </Card>
   )
}
