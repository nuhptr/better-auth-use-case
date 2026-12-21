"use client"

import type { AuthActionState } from "@models/auth-forms.model"
import { Alert } from "@views/components/ui"

/**
 * Props accepted by the ActionStatusFeedback component.
 */
export interface ActionStatusFeedbackProperties {
   readonly actionState: AuthActionState
   readonly successTitle: string
   readonly errorTitle: string
}

/**
 * Renders accessible success or error feedback alerts for Server Action form
 * submissions without duplicating status branching across every form.
 */
export function ActionStatusFeedback({
   actionState,
   successTitle,
   errorTitle,
}: ActionStatusFeedbackProperties) {
   if (!actionState.message) {
      return null
   }

   if (actionState.status === "success") {
      return (
         <Alert tone="success" title={successTitle}>
            {actionState.message}
         </Alert>
      )
   }

   if (actionState.status === "error") {
      return (
         <Alert tone="error" title={errorTitle}>
            {actionState.message}
         </Alert>
      )
   }

   return null
}
