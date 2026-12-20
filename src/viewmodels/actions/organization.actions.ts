"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import { extractFieldErrors, type AuthActionState } from "@models/auth-forms.model"
import {
   acceptInvitationSchema,
   createOrganizationSchema,
   inviteMemberSchema,
   switchOrganizationSchema,
} from "@models/organization.model"
import { PERMISSION_CODES } from "@models/permission.model"
import { betterAuthInstance } from "@services/adapters/better-auth"
import { evaluatePermission } from "@services/guards/permission.guard"
import { requireAuthenticatedSession } from "@services/guards/session.guard"
import { mapAuthErrorMessage } from "@viewmodels/mappers/auth-error.mapper"

/**
 * Safely reads a string field from a submitted FormData payload.
 */
function readFormField(formData: FormData, fieldName: string): string {
   const rawValue = formData.get(fieldName)

   return typeof rawValue === "string" ? rawValue : ""
}

/**
 * Server Action ViewModel for creating a new multi-tenant organization
 * workspace. Enforces `organization:create` via PBAC before delegating
 * creation to Better Auth and revalidating `/organizations`.
 */
export async function createOrganizationAction(
   previousState: AuthActionState,
   formData: FormData
): Promise<AuthActionState> {
   void previousState

   const guardResult = await evaluatePermission(PERMISSION_CODES.ORGANIZATION_CREATE)

   if (!guardResult.authorized) {
      return {
         status: "error",
         message: "You do not have permission to create organization workspaces.",
      }
   }

   const parsedInput = createOrganizationSchema.safeParse({
      name: readFormField(formData, "name"),
      slug: readFormField(formData, "slug").trim().toLowerCase(),
   })

   if (!parsedInput.success) {
      return {
         status: "error",
         message: "Please fix the highlighted organization fields before creating a workspace.",
         fieldErrors: extractFieldErrors(parsedInput.error),
      }
   }

   const requestHeaders = await headers()

   try {
      await betterAuthInstance.api.createOrganization({
         body: {
            name: parsedInput.data.name,
            slug: parsedInput.data.slug,
         },
         headers: requestHeaders,
      })

      revalidatePath("/organizations")

      return {
         status: "success",
         message: `Created organization workspace "${parsedInput.data.name}".`,
      }
   } catch (caughtError) {
      const mappedError = mapAuthErrorMessage(caughtError)

      return {
         status: "error",
         message: mappedError.message,
      }
   }
}

/**
 * Server Action ViewModel for switching the authenticated user's active
 * organization workspace context. Enforces `organization:read` via PBAC and
 * revalidates `/organizations` and `/dashboard`.
 */
export async function setActiveOrganizationAction(
   previousState: AuthActionState,
   formData: FormData
): Promise<AuthActionState> {
   void previousState

   const guardResult = await evaluatePermission(PERMISSION_CODES.ORGANIZATION_READ)

   if (!guardResult.authorized) {
      return {
         status: "error",
         message: "You do not have permission to switch organization workspaces.",
      }
   }

   const parsedInput = switchOrganizationSchema.safeParse({
      organizationId: readFormField(formData, "organizationId").trim(),
   })

   if (!parsedInput.success) {
      return {
         status: "error",
         message: "Unable to identify which organization workspace to activate.",
         fieldErrors: extractFieldErrors(parsedInput.error),
      }
   }

   const requestHeaders = await headers()

   try {
      await betterAuthInstance.api.setActiveOrganization({
         body: {
            organizationId: parsedInput.data.organizationId,
         },
         headers: requestHeaders,
      })

      revalidatePath("/organizations")
      revalidatePath("/dashboard")

      return {
         status: "success",
         message: "Active organization workspace updated.",
      }
   } catch (caughtError) {
      const mappedError = mapAuthErrorMessage(caughtError)

      return {
         status: "error",
         message: mappedError.message,
      }
   }
}

/**
 * Server Action ViewModel for inviting a member to an organization workspace
 * by email address and role. Enforces `organization:members:invite` scoped to
 * the target `organizationId` via PBAC before calling Better Auth.
 */
export async function inviteOrganizationMemberAction(
   previousState: AuthActionState,
   formData: FormData
): Promise<AuthActionState> {
   void previousState

   const rawOrganizationId = readFormField(formData, "organizationId").trim()
   const guardResult = await evaluatePermission(
      PERMISSION_CODES.ORGANIZATION_MEMBERS_INVITE,
      rawOrganizationId.length > 0 ? rawOrganizationId : undefined
   )

   if (!guardResult.authorized) {
      return {
         status: "error",
         message: "You do not have permission to invite members to this organization.",
      }
   }

   const parsedInput = inviteMemberSchema.safeParse({
      organizationId: rawOrganizationId,
      email: readFormField(formData, "email"),
      role: readFormField(formData, "role").trim(),
   })

   if (!parsedInput.success) {
      return {
         status: "error",
         message: "Please fix the highlighted invitation fields before sending.",
         fieldErrors: extractFieldErrors(parsedInput.error),
      }
   }

   const requestHeaders = await headers()

   try {
      await betterAuthInstance.api.createInvitation({
         body: {
            organizationId: parsedInput.data.organizationId,
            email: parsedInput.data.email,
            role: parsedInput.data.role,
         },
         headers: requestHeaders,
      })

      revalidatePath("/organizations")

      return {
         status: "success",
         message: `Invitation sent to ${parsedInput.data.email}.`,
      }
   } catch (caughtError) {
      const mappedError = mapAuthErrorMessage(caughtError)

      return {
         status: "error",
         message: mappedError.message,
      }
   }
}

/**
 * Server Action ViewModel for accepting a pending organization workspace
 * invitation on behalf of the currently authenticated user. Revalidates
 * `/organizations` and `/dashboard` after membership creation.
 */
export async function acceptOrganizationInvitationAction(
   previousState: AuthActionState,
   formData: FormData
): Promise<AuthActionState> {
   void previousState

   await requireAuthenticatedSession()

   const parsedInput = acceptInvitationSchema.safeParse({
      invitationId: readFormField(formData, "invitationId").trim(),
   })

   if (!parsedInput.success) {
      return {
         status: "error",
         message: "Invitation identifier is missing or invalid.",
         fieldErrors: extractFieldErrors(parsedInput.error),
      }
   }

   const requestHeaders = await headers()

   try {
      await betterAuthInstance.api.acceptInvitation({
         body: {
            invitationId: parsedInput.data.invitationId,
         },
         headers: requestHeaders,
      })

      revalidatePath("/organizations")
      revalidatePath("/dashboard")

      return {
         status: "success",
         message: "Invitation accepted. You are now a member of this organization.",
      }
   } catch (caughtError) {
      const mappedError = mapAuthErrorMessage(caughtError)

      return {
         status: "error",
         message: mappedError.message,
      }
   }
}
