"use client"

import { useActionState, useState } from "react"
import { INITIAL_AUTH_ACTION_STATE } from "@models/auth-forms.model"
import { createOrganizationAction } from "@viewmodels/actions/organization.actions"
import { ActionStatusFeedback } from "@views/components/shared/action-status-feedback"
import { Button, FieldError, Input, Label } from "@views/components/ui"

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
 * Renders the organization creation form with automatic URL slug derivation
 * wired to `createOrganizationAction`.
 */
export function OrganizationCreateForm() {
   const [createState, submitCreateAction, isCreating] = useActionState(
      createOrganizationAction,
      INITIAL_AUTH_ACTION_STATE
   )
   const [organizationNameInput, setOrganizationNameInput] = useState("")
   const [organizationSlugInput, setOrganizationSlugInput] = useState("")
   const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false)

   const createNameError = createState.fieldErrors?.name
   const createSlugError = createState.fieldErrors?.slug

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

   return (
      <form action={submitCreateAction} className="space-y-5">
         <ActionStatusFeedback
            actionState={createState}
            successTitle="Organization created"
            errorTitle="Could not create organization"
         />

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
                  onChange={(changeEvent) => handleOrganizationNameChange(changeEvent.target.value)}
                  required
                  disabled={isCreating}
                  hasError={Boolean(createNameError)}
                  aria-describedby={createNameError ? "org-create-name-error" : undefined}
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
                  onChange={(changeEvent) => handleOrganizationSlugChange(changeEvent.target.value)}
                  required
                  disabled={isCreating}
                  hasError={Boolean(createSlugError)}
                  aria-describedby={createSlugError ? "org-create-slug-error" : undefined}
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
   )
}
